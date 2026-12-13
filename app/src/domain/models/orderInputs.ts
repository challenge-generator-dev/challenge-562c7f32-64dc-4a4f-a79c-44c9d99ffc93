/**
 * Contratos de entrada del API y filtros de consulta.
 *
 * Aquí viven los DTO que cruzan la frontera HTTP hacia los casos de uso.
 * Se mantienen como tipos puros: la validación estructural ocurre en la
 * capa de aplicación/adaptadores y el dominio solo aporta constantes y
 * normalizadores compartidos.
 */

/** Línea de detalle tal como la envía el cliente en el cuerpo del request. */
export interface OrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

/** Cuerpo de POST /orders. El total y las fechas los calcula el servidor. */
export interface CreateOrderRequest {
  customerId: string;
  items: OrderItemInput[];
}

/**
 * Cuerpo de PUT /orders/:id. Todos los campos son opcionales: solo se
 * aplican los presentes y el estado se valida contra el catálogo del dominio.
 */
export interface UpdateOrderRequest {
  customerId?: string;
  items?: OrderItemInput[];
  status?: string;
}

/** Parámetros de query soportados por GET /orders. */
export interface ListOrdersQuery {
  limit?: number;
  cursor?: string;
}

/** Consulta ya normalizada que reciben los casos de uso y el repositorio. */
export interface NormalizedListOrdersQuery {
  limit: number;
  cursor?: string;
}

/** Límite por defecto de la paginación del listado de órdenes. */
export const DEFAULT_PAGE_LIMIT = 20;

/** Tope duro para proteger la tabla y el costo de lectura en DynamoDB. */
export const MAX_PAGE_LIMIT = 50;

/**
 * Acota el límite solicitado por el cliente dentro del rango permitido.
 * Valores ausentes, no finitos o menores que uno caen al valor por defecto.
 */
export function normalizePageLimit(rawLimit?: number): number {
  if (rawLimit === undefined || !Number.isFinite(rawLimit)) {
    return DEFAULT_PAGE_LIMIT;
  }
  const integerLimit = Math.trunc(rawLimit);
  if (integerLimit < 1) {
    return DEFAULT_PAGE_LIMIT;
  }
  return Math.min(integerLimit, MAX_PAGE_LIMIT);
}

/**
 * Normaliza la query completa: aplica el límite acotado y conserva el cursor
 * opaco solo cuando viene informado. El cursor se interpreta en el adaptador
 * de persistencia, nunca en el dominio.
 */
export function normalizeListOrdersQuery(
  query: ListOrdersQuery,
): NormalizedListOrdersQuery {
  const normalized: NormalizedListOrdersQuery = {
    limit: normalizePageLimit(query.limit),
  };
  if (query.cursor !== undefined && query.cursor.trim() !== '') {
    normalized.cursor = query.cursor;
  }
  return normalized;
}