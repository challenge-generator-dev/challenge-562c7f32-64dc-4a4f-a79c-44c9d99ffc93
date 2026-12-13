import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

import { OrderNotFoundError } from '../domain/errors/orderErrors';
import { Order } from '../domain/models/order';
import { DynamoDbClient } from '../infrastructure/persistence/dynamodb/dynamoDbClient';
import {
  DynamoOrderRepository,
  PersistenceError,
} from '../infrastructure/persistence/dynamodb/dynamoOrderRepository';

type SendHandler = (command: unknown) => Promise<unknown>;

class FakeDynamoDbClient {
  readonly sentCommands: unknown[] = [];

  constructor(private readonly handler: SendHandler) {}

  send(command: unknown): Promise<unknown> {
    this.sentCommands.push(command);
    return this.handler(command);
  }
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'o-1',
    customerId: 'c-1',
    items: [{ productId: 'p-1', quantity: 2, unitPrice: 10 }],
    status: 'pendiente',
    total: 20,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildRepository(handler: SendHandler): {
  repository: DynamoOrderRepository;
  client: FakeDynamoDbClient;
} {
  const client = new FakeDynamoDbClient(handler);
  const repository = new DynamoOrderRepository(
    client as unknown as DynamoDbClient,
    'orders-test',
  );
  return { repository, client };
}

function conditionalCheckFailed(): Error {
  const error = new Error('The conditional request failed');
  error.name = 'ConditionalCheckFailedException';
  return error;
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba que la operación fallara.');
}

describe('DynamoOrderRepository', () => {
  it('create persiste la orden y la devuelve', async () => {
    const order = buildOrder();
    const { repository, client } = buildRepository(async () => ({}));

    await expect(repository.create(order)).resolves.toBeUndefined();

    expect(client.sentCommands).toHaveLength(1);
    const command = client.sentCommands[0];
    expect(command).toBeInstanceOf(PutCommand);

    const input = (command as PutCommand).input;
    expect(input.TableName).toBe('orders-test');
    expect(input.Item).toEqual(order);
    expect(input.ConditionExpression).toBe(
      'attribute_not_exists(orderId)',
    );
  });

  it('findById retorna la orden existente', async () => {
    const storedOrder = buildOrder({ orderId: 'o-1' });
    const { repository, client } = buildRepository(async () => ({
      Item: { ...storedOrder },
    }));

    const result = await repository.findById('o-1');

    expect(result).toEqual(storedOrder);
    expect(client.sentCommands[0]).toBeInstanceOf(GetCommand);
    const input = (client.sentCommands[0] as GetCommand).input;
    expect(input.Key).toEqual({ orderId: 'o-1' });
  });

  it('findById retorna null cuando la orden no existe', async () => {
    const { repository } = buildRepository(async () => ({}));

    await expect(repository.findById('o-404')).resolves.toBeNull();
  });

  it('update sobre orden inexistente lanza OrderNotFound', async () => {
    const { repository } = buildRepository(async () => {
      throw conditionalCheckFailed();
    });

    await expect(
      repository.update(buildOrder({ orderId: 'o-404' })),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('un fallo del cliente se traduce a PersistenceError', async () => {
    const { repository } = buildRepository(async () => {
      const error = new Error('socket hang up');
      error.name = 'NetworkingError';
      throw error;
    });

    const error = await captureError(repository.delete('o-1'));

    expect(error).toBeInstanceOf(PersistenceError);
    expect((error as Error).message).not.toContain('socket hang up');
  });
});