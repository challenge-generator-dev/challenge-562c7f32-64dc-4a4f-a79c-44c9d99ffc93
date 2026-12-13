import { Order } from '../models/order';
import { ListOrdersQuery } from '../models/orderInputs';
import { OrderPage } from '../models/orderPage';

/**
 * Puerto de los casos de uso de consulta de pedidos.
 *
 * Separa las lecturas de las escrituras para que el adaptador HTTP de
 * consultas pueda evolucionar de forma independiente. Ninguna operación de
 * este contrato muta estado.
 */
export interface OrderQueryServicePort {
  /**
   * Obtiene una orden por su identificador. La implementación debe lanzar
   * un error de dominio cuando la orden no existe, en lugar de retornar
   * estructuras nulas hacia la capa de presentación.
   */
  getOrder(orderId: string): Promise<Order>;

  /**
   * Lista órdenes aplicando el límite acotado del dominio y el cursor opaco
   * recibido del cliente. Retorna siempre una {@link OrderPage} consistente.
   */
  listOrders(query: ListOrdersQuery): Promise<OrderPage>;
}

/** Operaciones de lectura expuestas por el puerto de consultas. */
export type OrderQueryOperation = keyof OrderQueryServicePort;