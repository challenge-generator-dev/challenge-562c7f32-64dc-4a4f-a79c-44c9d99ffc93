import { Order } from '../models/order';
import { OrderPage } from '../models/orderPage';

/**
 * Puerto de persistencia del agregado de órdenes.
 *
 * El dominio define el contrato y la infraestructura lo implementa. Las
 * escrituras del adaptador deben usar condiciones de existencia sobre
 * `orderId` para no sobrescribir órdenes ajenas ni crear duplicados, y deben
 * traducir los fallos del SDK a errores del dominio sin filtrar detalles de
 * AWS hacia la capa HTTP.
 */
export interface OrderRepository {
  /**
   * Persiste una orden nueva. Debe fallar si el `orderId` ya existe
   * (equivalente a attribute_not_exists en la implementación DynamoDB).
   */
  create(order: Order): Promise<void>;

  /** Recupera una orden por su clave; retorna null si no existe. */
  findById(orderId: string): Promise<Order | null>;

  /**
   * Actualiza una orden existente. Debe fallar si el `orderId` no existe
   * (equivalente a attribute_exists en la implementación DynamoDB).
   */
  update(order: Order): Promise<void>;

  /** Elimina una orden existente; la ausencia debe reportarse como error. */
  delete(orderId: string): Promise<void>;

  /**
   * Lista órdenes con paginación acotada. `limit` ya viene normalizado por
   * los casos de uso y `cursor` es el token opaco de la página anterior.
   */
  list(limit: number, cursor?: string): Promise<OrderPage>;
}

/** Token de inyección para enlazar el puerto con su adaptador concreto. */
export const ORDER_REPOSITORY = Symbol('OrderRepository');