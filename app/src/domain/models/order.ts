/**
 * Modelos del dominio de pedidos.
 *
 * Este módulo concentra el vocabulario del negocio: el estado permitido de
 * una orden, sus líneas de detalle y la entidad completa que viaja entre
 * capas. No depende de Express, del SDK de DynamoDB ni de variables de
 * entorno; es la pieza más estable de la arquitectura hexagonal.
 */

/** Estados válidos del ciclo de vida de una orden. */
export type OrderStatus = 'pendiente' | 'procesada' | 'cancelada';

/** Catálogo inmutable de estados aceptado por las reglas del negocio. */
export const ORDER_STATUSES: readonly OrderStatus[] = [
  'pendiente',
  'procesada',
  'cancelada',
];

/** Estado inicial asignado por el servidor al registrar una orden. */
export const DEFAULT_ORDER_STATUS: OrderStatus = 'pendiente';

/**
 * Línea de detalle de una orden ya persistida.
 * Los importes se conservan como números decimales en la moneda del dominio.
 */
export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Entidad principal del agregado de pedidos.
 *
 * `status` se expone como string para respetar el contrato HTTP, pero toda
 * escritura debe pasar por {@link isOrderStatus} antes de asignar un valor.
 * Las fechas viajan serializadas en ISO 8601.
 */
export interface Order {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  status: string;
  total: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Type guard de estado. Evita comparaciones sueltas contra literales y
 * centraliza la regla de validación exigida por el dominio.
 */
export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

/** Redondea un importe a dos decimales sin arrastrar ruido de punto flotante. */
export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/** Subtotal de una línea: cantidad por precio unitario, redondeado. */
export function calculateLineSubtotal(item: OrderItem): number {
  return roundMoney(item.quantity * item.unitPrice);
}

/**
 * Calcula el total de la orden en el servidor a partir de sus líneas.
 * Nunca se acepta un total enviado por el cliente: es una regla del dominio.
 */
export function calculateOrderTotal(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}