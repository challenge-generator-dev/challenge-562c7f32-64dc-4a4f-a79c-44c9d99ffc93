import { Server } from 'node:http';
import { AddressInfo } from 'node:net';
import express from 'express';
import {
  OrderQueryService,
  ValidationError,
} from '../application/services/orderQueryService';
import { Order } from '../domain/models/order';
import {
  DEFAULT_PAGE_LIMIT,
  ListOrdersQuery,
  MAX_PAGE_LIMIT,
} from '../domain/models/orderInputs';
import { OrderPage } from '../domain/models/orderPage';
import { OrderQueryServicePort } from '../domain/ports/orderQueryServicePort';
import { OrderRepository } from '../domain/ports/orderRepository';
import { createOrdersQueryRouter } from '../infrastructure/http/routes/ordersQueryRouter';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'o-1',
    customerId: 'cliente-1',
    items: [{ productId: 'producto-1', quantity: 1, unitPrice: 10 }],
    status: 'pendiente',
    total: 10,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildRepository(
  listImplementation: OrderRepository['list'],
): OrderRepository {
  return {
    create: jest.fn(async (_order: Order): Promise<void> => undefined),
    findById: jest.fn(async (_orderId: string): Promise<Order | null> => null),
    update: jest.fn(async (_order: Order): Promise<void> => undefined),
    delete: jest.fn(async (_orderId: string): Promise<void> => undefined),
    list: listImplementation,
  };
}

function buildQueryService(
  listOrders: OrderQueryServicePort['listOrders'],
): OrderQueryServicePort {
  return {
    getOrder: jest.fn(async (_orderId: string): Promise<Order> => {
      throw new Error('Operación no utilizada en esta prueba.');
    }),
    listOrders,
  };
}

async function withQueryServer<T>(
  service: OrderQueryServicePort,
  run: (baseUrl: string) => Promise<T>,
): Promise<T> {
  const app = express();
  app.use(createOrdersQueryRouter(service));

  const server: Server = app.listen(0);
  try {
    await new Promise<void>((resolve, reject) => {
      server.once('listening', () => resolve());
      server.once('error', (error) => reject(error));
    });

    const address = server.address() as AddressInfo;
    return await run(`http://127.0.0.1:${address.port}`);
  } finally {
    if (server.listening) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  }
}

describe('OrderQueryService', () => {
  it('listOrders devuelve una página con nextToken', async () => {
    const orders = [
      buildOrder({ orderId: 'o-1' }),
      buildOrder({ orderId: 'o-2' }),
    ];
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: orders,
        nextToken: 'siguiente-pagina',
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    const page = await service.listOrders({ limit: 2 });

    expect(list).toHaveBeenCalledWith(2, undefined);
    expect(page.items).toEqual(orders);
    expect(page.nextToken).toBe('siguiente-pagina');
  });

  it('listOrders devuelve página vacía cuando no hay órdenes', async () => {
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    const page = await service.listOrders({});

    expect(list).toHaveBeenCalledWith(DEFAULT_PAGE_LIMIT, undefined);
    expect(page).toEqual({ items: [] });
    expect(page.nextToken).toBeUndefined();
  });

  it('listOrders rechaza un límite fuera de rango', async () => {
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    for (const limit of [0, MAX_PAGE_LIMIT + 1]) {
      await expect(service.listOrders({ limit })).rejects.toBeInstanceOf(
        ValidationError,
      );
    }

    expect(list).not.toHaveBeenCalled();
  });

  it('listOrders rechaza un cursor malformado', async () => {
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    await expect(
      service.listOrders({ cursor: 'invalido' }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(list).not.toHaveBeenCalled();
  });

  it('listOrders propaga el fallo del repositorio', async () => {
    const failure = new Error('Fallo simulado de DynamoDB.');
    failure.name = 'PersistenceError';
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => {
        throw failure;
      },
    );
    const service = new OrderQueryService(buildRepository(list));

    await expect(service.listOrders({ limit: 2 })).rejects.toBe(failure);
  });

  it('listOrders reenvía un cursor opaco válido', async () => {
    const cursor = Buffer.from(
      JSON.stringify({ orderId: 'o-2' }),
      'utf8',
    ).toString('base64url');
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [buildOrder({ orderId: 'o-3' })],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    await service.listOrders({ limit: 2, cursor });

    expect(list).toHaveBeenCalledWith(2, cursor);
  });
});

describe('createOrdersQueryRouter', () => {
  it('GET /orders con limit responde 200 con la página', async () => {
    const page: OrderPage = {
      items: [
        buildOrder({ orderId: 'o-1' }),
        buildOrder({ orderId: 'o-2' }),
      ],
      nextToken: 'siguiente-pagina',
    };
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => page,
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders?limit=2`);
      const body = (await response.json()) as OrderPage;

      expect(response.status).toBe(200);
      expect(body).toEqual(page);
    });

    const receivedQuery = listOrders.mock.calls[0][0];
    expect(receivedQuery.limit).toBe(2);
    expect(receivedQuery.cursor).toBeUndefined();
  });

  it('GET /orders sin parámetros usa la primera página', async () => {
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => ({ items: [] }),
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ items: [] });
    });

    expect(listOrders).toHaveBeenCalledTimes(1);
    expect(listOrders.mock.calls[0][0].cursor).toBeUndefined();
  });

  it('GET /orders con limit inválido responde 400', async () => {
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => {
        throw new ValidationError(
          'El límite debe ser un entero entre 1 y 50.',
        );
      },
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders?limit=0`);
      const body = (await response.json()) as {
        error?: string;
        message?: string;
      };

      expect(response.status).toBe(400);
      expect(body.error).toBe('ValidationError');
      expect(body.message).toMatch(/límite/i);
    });
  });

  it('GET /orders con cursor inválido responde 400', async () => {
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => {
        throw new ValidationError(
          'El cursor de paginación no puede decodificarse.',
        );
      },
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders?cursor=invalido`);
      const body = (await response.json()) as {
        error?: string;
        message?: string;
      };

      expect(response.status).toBe(400);
      expect(body.error).toBe('ValidationError');
      expect(body.message).toMatch(/cursor/i);
    });
  });
});