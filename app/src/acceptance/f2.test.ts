import { Server } from 'node:http';
import { AddressInfo } from 'node:net';
import express from 'express';
import { OrderService } from '../application/services/orderService';
import { OrderNotFoundError } from '../domain/errors/orderErrors';
import { Order } from '../domain/models/order';
import { OrderPage } from '../domain/models/orderPage';
import { OrderRepository } from '../domain/ports/orderRepository';
import { OrderServicePort } from '../domain/ports/orderServicePort';
import { createOrdersRouter } from '../infrastructure/http/routes/ordersRouter';

type OrdersHttpService = OrderServicePort & {
  getOrder(orderId: string): Promise<Order>;
};

class InMemoryOrderRepository implements OrderRepository {
  readonly orders = new Map<string, Order>();
  createCalls = 0;
  updateCalls = 0;
  readonly deletedOrderIds: string[] = [];

  async create(order: Order): Promise<void> {
    this.createCalls += 1;
    if (this.orders.has(order.orderId)) {
      throw new Error('La orden ya existe.');
    }
    this.orders.set(order.orderId, order);
  }

  async findById(orderId: string): Promise<Order | null> {
    return this.orders.get(orderId) ?? null;
  }

  async update(order: Order): Promise<void> {
    this.updateCalls += 1;
    if (!this.orders.has(order.orderId)) {
      throw new Error('La orden no existe.');
    }
    this.orders.set(order.orderId, order);
  }

  async delete(orderId: string): Promise<void> {
    if (!this.orders.has(orderId)) {
      throw new Error('La orden no existe.');
    }
    this.orders.delete(orderId);
    this.deletedOrderIds.push(orderId);
  }

  async list(limit: number, _cursor?: string): Promise<OrderPage> {
    return {
      items: [...this.orders.values()].slice(0, limit),
    };
  }
}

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

async function withOrdersServer<T>(
  service: OrderServicePort,
  run: (baseUrl: string) => Promise<T>,
): Promise<T> {
  const app = express();
  app.use(createOrdersRouter(service));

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

describe('OrderService', () => {
  it('createOrder calcula el total y deja la orden en PENDING', async () => {
    const repository = new InMemoryOrderRepository();
    const service = new OrderService(repository);

    const created = await service.createOrder({
      customerId: 'cliente-1',
      items: [
        { productId: 'producto-1', quantity: 2, unitPrice: 10 },
        { productId: 'producto-2', quantity: 1, unitPrice: 5.5 },
      ],
    });

    expect(typeof created.orderId).toBe('string');
    expect(created.orderId.length).toBeGreaterThan(0);
    expect(created.total).toBeCloseTo(25.5, 2);
    expect(['pendiente', 'PENDING', 'pending']).toContain(created.status);
    expect(repository.createCalls).toBe(1);
    expect(repository.orders.get(created.orderId)).toEqual(created);
  });

  it('createOrder rechaza una orden sin ítems', async () => {
    const repository = new InMemoryOrderRepository();
    const service = new OrderService(repository);

    await expect(
      service.createOrder({ customerId: 'cliente-1', items: [] }),
    ).rejects.toThrow();

    expect(repository.createCalls).toBe(0);
  });

  it('getOrder lanza OrderNotFound si el repositorio no la tiene', async () => {
    const repository = new InMemoryOrderRepository();
    const service = new OrderService(repository);

    await expect(service.getOrder('o-404')).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );
  });

  it('updateOrder rechaza modificar una orden que no está en PENDING', async () => {
    const repository = new InMemoryOrderRepository();
    repository.orders.set(
      'o-1',
      buildOrder({ orderId: 'o-1', status: 'procesada' }),
    );
    const service = new OrderService(repository);

    await expect(
      service.updateOrder('o-1', { customerId: 'cliente-2' }),
    ).rejects.toThrow();

    expect(repository.updateCalls).toBe(0);
  });

  it('deleteOrder delega el borrado en el repositorio', async () => {
    const repository = new InMemoryOrderRepository();
    repository.orders.set('o-1', buildOrder({ orderId: 'o-1' }));
    const service = new OrderService(repository);

    const result = await service.deleteOrder('o-1');

    expect(result).toBeUndefined();
    expect(repository.deletedOrderIds).toEqual(['o-1']);
    expect(repository.orders.has('o-1')).toBe(false);
  });
});

describe('createOrdersRouter', () => {
  it('POST /orders responde 201 con Location', async () => {
    const order = buildOrder({ orderId: 'o-1' });
    const createOrder = jest.fn(async () => order);
    const service: OrdersHttpService = {
      createOrder,
      updateOrder: jest.fn(async () => order),
      deleteOrder: jest.fn(async () => undefined),
      getOrder: jest.fn(async () => order),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          customerId: 'cliente-1',
          items: [{ productId: 'producto-1', quantity: 1, unitPrice: 10 }],
        }),
      });

      expect(response.status).toBe(201);
      expect(response.headers.get('location')).toBe('/orders/o-1');
      expect(await response.json()).toEqual(order);
    });

    expect(createOrder).toHaveBeenCalledTimes(1);
  });

  it('GET /orders/:id responde 200 con la orden', async () => {
    const order = buildOrder({ orderId: 'o-1' });
    const getOrder = jest.fn(async (_orderId: string) => order);
    const service: OrdersHttpService = {
      createOrder: jest.fn(async () => order),
      updateOrder: jest.fn(async () => order),
      deleteOrder: jest.fn(async () => undefined),
      getOrder,
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders/o-1`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(order);
    });

    expect(getOrder).toHaveBeenCalledWith('o-1');
  });

  it('GET /orders/:id inexistente responde 404', async () => {
    const service: OrdersHttpService = {
      createOrder: jest.fn(async () => buildOrder()),
      updateOrder: jest.fn(async () => buildOrder()),
      deleteOrder: jest.fn(async () => undefined),
      getOrder: jest.fn(async (_orderId: string): Promise<Order> => {
        throw new OrderNotFoundError('o-404');
      }),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders/o-404`);
      const body = (await response.json()) as Record<string, unknown>;

      expect(response.status).toBe(404);
      expect(body).not.toHaveProperty('stack');
    });
  });

  it('DELETE /orders/:id responde 204', async () => {
    const deleteOrder = jest.fn(async (_orderId: string): Promise<void> => {
      return undefined;
    });
    const service: OrdersHttpService = {
      createOrder: jest.fn(async () => buildOrder()),
      updateOrder: jest.fn(async () => buildOrder()),
      deleteOrder,
      getOrder: jest.fn(async () => buildOrder()),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders/o-1`, {
        method: 'DELETE',
      });

      expect(response.status).toBe(204);
      expect(await response.text()).toBe('');
    });

    expect(deleteOrder).toHaveBeenCalledWith('o-1');
  });

  it('POST /orders con cuerpo inválido responde 400', async () => {
    const createOrder = jest.fn(async () => buildOrder());
    const service: OrdersHttpService = {
      createOrder,
      updateOrder: jest.fn(async () => buildOrder()),
      deleteOrder: jest.fn(async () => undefined),
      getOrder: jest.fn(async () => buildOrder()),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{"customerId":',
      });

      expect(response.status).toBe(400);
    });

    expect(createOrder).not.toHaveBeenCalled();
  });
});