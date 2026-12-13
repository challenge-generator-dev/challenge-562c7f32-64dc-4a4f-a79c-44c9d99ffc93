// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';

import {
  OrderConflictError,
  OrderError,
  OrderNotFoundError,
} from '../../../domain/errors/orderErrors';
import { Order, OrderItem } from '../../../domain/models/order';
import { OrderPage, buildOrderPage } from '../../../domain/models/orderPage';
import { OrderRepository } from '../../../domain/ports/orderRepository';
import { Env } from '../../config/env';
import { DynamoDbClient } from './dynamoDbClient';

const CONDITIONAL_CHECK_FAILED = 'ConditionalCheckFailedException';
const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_PAGE_LIMIT = 20;

interface DynamoDocumentSender {
  send(command: unknown): Promise<any>;
}

type ErrorBaseConstructor = new (message: string) => Error;
type OrderErrorConstructor = new (reference: string) => OrderError;

const OrderErrorBase = OrderError as unknown as ErrorBaseConstructor;
const OrderNotFoundErrorType = OrderNotFoundError as unknown as OrderErrorConstructor;
const OrderConflictErrorType = OrderConflictError as unknown as OrderErrorConstructor;

/**
 * Error de infraestructura que encapsula los fallos del SDK de DynamoDB.
 * El mensaje es seguro para la capa HTTP; la causa cruda queda solo para logs.
 */
export class PersistenceError extends OrderErrorBase {
  readonly code = 'PERSISTENCE_ERROR';
  readonly cause?: unknown;

  constructor(
    message = 'No fue posible completar la operación de persistencia.',
    cause?: unknown,
  ) {
    super(message);
    this.name = 'PersistenceError';
    this.cause = cause;
  }
}

/**
 * Adaptador de salida que implementa {@link OrderRepository} sobre una tabla
 * DynamoDB cuya clave de partición es orderId.
 *
 * Recibe por constructor un cliente con operación `send` (o un envoltorio que
 * lo exponga) y el nombre de la tabla, de modo que las pruebas pueden inyectar
 * un doble sin credenciales ni red. Las escrituras son condicionales para no
 * crear duplicados ni modificar órdenes ajenas, y los errores del SDK se
 * traducen a errores del dominio antes de cruzar la frontera de persistencia.
 */
export class DynamoOrderRepository implements OrderRepository {
  private readonly sender: DynamoDocumentSender;
  private readonly tableName: string;

  constructor(client: DynamoDbClient, tableNameOrEnv?: string | Env) {
    this.sender = resolveSender(client);
    this.tableName = resolveTableName(tableNameOrEnv);
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async update(order: Order): Promise<void>;
  async update(orderId: string, changes: Partial<Order>): Promise<void>;
  async update(
    orderOrId: Order | string,
    changes: Partial<Order> = {},
  ): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  async list(limit: number, cursor?: string): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  /** Alias de consulta paginada para consumidores que nombran la operación así. */
  async queryPage(limit: number, cursor?: string): Promise<OrderPage> {
    throw new Error('TODO(reto): queryPage');
  }

  private async mergeExistingOrder(
    orderId: string,
    changes: Partial<Order>,
  ): Promise<Order> {
    throw new Error('TODO(reto): mergeExistingOrder');
  }
}

function resolveSender(client: DynamoDbClient): DynamoDocumentSender {
  const candidate = client as unknown as Record<string, unknown>;

  if (typeof candidate?.send === 'function') {
    return candidate as unknown as DynamoDocumentSender;
  }

  const nestedKeys = [
    'documentClient',
    'docClient',
    'dynamoDocumentClient',
    'client',
  ];
  for (const key of nestedKeys) {
    const nested = candidate?.[key];
    if (isRecord(nested) && typeof nested.send === 'function') {
      return nested as unknown as DynamoDocumentSender;
    }
  }

  const accessorKeys = ['getClient', 'getDocumentClient', 'resolve'];
  for (const key of accessorKeys) {
    const accessor = candidate?.[key];
    if (typeof accessor === 'function') {
      const resolved = (accessor as () => unknown).call(client);
      if (isRecord(resolved) && typeof resolved.send === 'function') {
        return resolved as unknown as DynamoDocumentSender;
      }
    }
  }

  throw new Error(
    'El cliente DynamoDB inyectado no expone una operación send utilizable.',
  );
}

function resolveTableName(source?: string | Env): string {
  if (typeof source === 'string' && source.trim() !== '') {
    return source.trim();
  }

  if (source !== undefined) {
    const configured = readTableName(
      source as unknown as Record<string, unknown>,
    );
    if (configured !== undefined) {
      return configured;
    }
  }

  const fromEnvironment =
    process.env.ORDERS_TABLE_NAME ?? process.env.DYNAMODB_TABLE_NAME;
  if (fromEnvironment !== undefined && fromEnvironment.trim() !== '') {
    return fromEnvironment.trim();
  }

  return DEFAULT_TABLE_NAME;
}

function readTableName(
  record: Record<string, unknown>,
): string | undefined {
  const preferredKeys = [
    'ordersTableName',
    'orderTableName',
    'dynamoDbTableName',
    'dynamodbTableName',
    'dynamoTableName',
    'ordersTable',
    'tableName',
  ];

  for (const key of preferredKeys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim();
    }
  }

  for (const [key, value] of Object.entries(record)) {
    if (
      typeof value === 'string' &&
      value.trim() !== '' &&
      key.toLowerCase().includes('table')
    ) {
      return value.trim();
    }
  }

  return undefined;
}

function applyOrderChanges(
  order: Order,
  changes: Partial<Order>,
): Order {
  return {
    orderId: order.orderId,
    customerId: changes.customerId ?? order.customerId,
    items:
      changes.items !== undefined
        ? changes.items.map(copyOrderItem)
        : order.items,
    status: changes.status ?? order.status,
    total: changes.total ?? order.total,
    createdAt: changes.createdAt ?? order.createdAt,
    updatedAt: changes.updatedAt ?? order.updatedAt,
  };
}

function toItem(order: Order): Record<string, unknown> {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    items: order.items.map(copyOrderItem),
    status: order.status,
    total: order.total,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

function toOrder(item: Record<string, unknown>): Order {
  const orderId = readString(item.orderId);
  const customerId = readString(item.customerId);

  if (orderId === undefined || customerId === undefined) {
    throw new PersistenceError(
      'Se encontró un registro de orden con una clave inválida.',
    );
  }

  return {
    orderId,
    customerId,
    items: toOrderItems(item.items),
    status: readString(item.status) ?? 'pendiente',
    total: readNumber(item.total),
    createdAt: readString(item.createdAt) ?? '',
    updatedAt: readString(item.updatedAt) ?? '',
  };
}

function toOrderItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((entry) => {
    const record = isRecord(entry) ? entry : {};
    return {
      productId: readString(record.productId) ?? '',
      quantity: readNumber(record.quantity),
      unitPrice: readNumber(record.unitPrice),
    };
  });
}

function copyOrderItem(item: OrderItem): OrderItem {
  return {
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  };
}

function encodeCursor(
  key: Record<string, unknown> | undefined,
): string | undefined {
  if (key === undefined || Object.keys(key).length === 0) {
    return undefined;
  }
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function decodeCursor(
  cursor?: string,
): Record<string, unknown> | undefined {
  if (cursor === undefined || cursor.trim() === '') {
    return undefined;
  }

  try {
    const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
    const parsed: unknown = JSON.parse(decoded);
    return isRecord(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const name = error.name;
  const code = error.Code ?? error.code ?? error.__type;
  return (
    name === CONDITIONAL_CHECK_FAILED ||
    code === CONDITIONAL_CHECK_FAILED ||
    code === 'ConditionalCheckFailed'
  );
}

function asPersistenceError(
  operation: string,
  cause: unknown,
): PersistenceError {
  if (cause instanceof PersistenceError) {
    return cause;
  }
  return new PersistenceError(
    `No fue posible ${operation} en el almacén de órdenes.`,
    cause,
  );
}

function orderNotFound(orderId: string): OrderError {
  return new OrderNotFoundErrorType(orderId);
}

function orderConflict(message: string): OrderError {
  return new OrderConflictErrorType(message);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function readNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}