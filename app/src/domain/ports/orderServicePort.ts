import { Order } from '../models/order';
import {
  CreateOrderRequest,
  UpdateOrderRequest,
} from '../models/orderInputs';

/**
 * Puerto de los casos de uso que modifican pedidos.
 *
 * Los adaptadores de entrada (routers HTTP, CLI, consumidores) invocan estas
 * operaciones sin conocer detalles de persistencia. La implementación vive en
 * la capa de aplicación y coordina con el puerto de repositorio del dominio.
 */
export interface OrderServicePort {
  /** Crea una orden con estado inicial y total calculado en el servidor. */
  createOrder(request: CreateOrderRequest): Promise<Order>;

  /**
   * Aplica cambios parciales sobre una orden existente y retorna su estado
   * resultante. Debe rechazar estados fuera del catálogo del dominio.
   */
  updateOrder(orderId: string, request: UpdateOrderRequest): Promise<Order>;

  /** Elimina una orden; la ausencia se comunica como error de no encontrado. */
  deleteOrder(orderId: string): Promise<void>;
}

/** Operaciones de escritura expuestas por el puerto, útiles para trazas y pruebas. */
export type OrderServiceOperation = keyof OrderServicePort;