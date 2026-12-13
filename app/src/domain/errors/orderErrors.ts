/**
 * Errores compartidos por el dominio y los casos de uso de órdenes.
 *
 * La capa HTTP traduce estas clases a respuestas sin conocer detalles de
 * persistencia. El dominio conserva el código estable del error, el estado
 * HTTP sugerido y, cuando aplica, información segura para diagnosticarlo.
 */

/** Códigos estables que pueden consumirse desde API, pruebas o monitoreo. */
export const ORDER_ERROR_CODES = {
  ORDER_ERROR: 'ORDER_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ORDER_CONFLICT: 'ORDER_CONFLICT',
  INVALID_ORDER_STATUS: 'INVALID_ORDER_STATUS',
  INVALID_ORDER_STATE_TRANSITION: 'INVALID_ORDER_STATE_TRANSITION',
  PERSISTENCE_ERROR: 'PERSISTENCE_ERROR',
} as const;

export type OrderErrorCode =
  (typeof ORDER_ERROR_CODES)[keyof typeof ORDER_ERROR_CODES];

/** Información adicional segura para incluir en logs o respuestas de error. */
export type OrderErrorDetails = Readonly<Record<string, unknown>>;

/**
 * Error base de la aplicación.
 *
 * Los adaptadores pueden usar `instanceof OrderError` para distinguir fallos
 * controlados de excepciones inesperadas. `statusCode` es una sugerencia para
 * la frontera HTTP; el dominio no depende de Express ni de ningún framework.
 */
export class OrderError extends Error {
  readonly code: OrderErrorCode;
  readonly statusCode: number;
  readonly details?: OrderErrorDetails;
  readonly cause?: unknown;

  constructor(
    message: string,
    code: OrderErrorCode = ORDER_ERROR_CODES.ORDER_ERROR,
    statusCode = 500,
    details?: OrderErrorDetails,
    cause?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;

    if (details !== undefined) {
      this.details = details;
    }
    if (cause !== undefined) {
      this.cause = cause;
    }

    Object.setPrototypeOf(this, new.target.prototype);
  }

  /** Alias semántico para adaptadores que nombran el estado como httpStatus. */
  get httpStatus(): number {
    return this.statusCode;
  }

  /** Representación serializable sin filtrar la causa interna. */
  toJSON(): Record<string, unknown> {
    const body: Record<string, unknown> = {
      code: this.code,
      message: this.message,
    };

    if (this.details !== undefined) {
      body.details = this.details;
    }

    return body;
  }
}

/** Entrada inválida: cuerpo incompleto, cantidades negativas o límites fuera de rango. */
export class ValidationError extends OrderError {
  constructor(
    message: string,
    details?: OrderErrorDetails,
    cause?: unknown,
  ) {
    super(
      message,
      ORDER_ERROR_CODES.VALIDATION_ERROR,
      400,
      details,
      cause,
    );
  }
}

/** La orden solicitada no existe o dejó de existir antes de completar la operación. */
export class OrderNotFoundError extends OrderError {
  readonly orderId: string;

  constructor(orderId: string, message?: string) {
    const safeOrderId = orderId.trim();
    const resolvedMessage =
      message ?? `No se encontró una orden con el identificador '${safeOrderId}'.`;

    super(resolvedMessage, ORDER_ERROR_CODES.ORDER_NOT_FOUND, 404, {
      orderId: safeOrderId,
    });

    this.orderId = safeOrderId;
  }
}

/** Conflicto de escritura, por ejemplo al intentar crear una clave ya existente. */
export class OrderConflictError extends OrderError {
  constructor(message: string, details?: OrderErrorDetails, cause?: unknown) {
    super(
      message,
      ORDER_ERROR_CODES.ORDER_CONFLICT,
      409,
      details,
      cause,
    );
  }
}

/** El estado solicitado no pertenece al catálogo permitido por el negocio. */
export class InvalidOrderStatusError extends ValidationError {
  readonly status: string;
  readonly allowedStatuses: readonly string[];

  constructor(status: string, allowedStatuses: readonly string[]) {
    const allowed = [...allowedStatuses];
    super(
      `El estado '${status}' no es válido. Estados permitidos: ${allowed.join(', ')}.`,
      { status, allowedStatuses: allowed },
    );

    this.name = new.target.name;
    this.status = status;
    this.allowedStatuses = allowed;
  }
}

/** La transición solicitada no está permitida para el estado actual de la orden. */
export class InvalidOrderStateTransitionError extends OrderError {
  readonly currentStatus: string;
  readonly requestedStatus: string;

  constructor(currentStatus: string, requestedStatus: string) {
    super(
      `No es posible cambiar una orden desde '${currentStatus}' hasta '${requestedStatus}'.`,
      ORDER_ERROR_CODES.INVALID_ORDER_STATE_TRANSITION,
      409,
      { currentStatus, requestedStatus },
    );

    this.currentStatus = currentStatus;
    this.requestedStatus = requestedStatus;
  }
}

/**
 * Fallo de infraestructura presentado al dominio sin exponer el error del SDK.
 * La causa original se conserva para logs internos, no para la respuesta HTTP.
 */
export class OrderPersistenceError extends OrderError {
  constructor(
    message = 'No fue posible completar la operación de persistencia.',
    cause?: unknown,
    details?: OrderErrorDetails,
  ) {
    super(
      message,
      ORDER_ERROR_CODES.PERSISTENCE_ERROR,
      500,
      details,
      cause,
    );
  }
}

/** Alias de compatibilidad para consumidores que nombran el error por su capa. */
export {
  OrderConflictError as OrderConflictErrorType,
  OrderNotFoundError as OrderNotFoundErrorType,
  OrderPersistenceError as RepositoryError,
  ValidationError as OrderValidationError,
};

/** Type guard seguro para errores originados en el dominio o la aplicación. */
export function isOrderError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}

/** Type guard para errores de entrada que deben traducirse a HTTP 400. */
export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

/** Type guard para ausencias que deben traducirse a HTTP 404. */
export function isOrderNotFoundError(
  error: unknown,
): error is OrderNotFoundError {
  return error instanceof OrderNotFoundError;
}

/** Obtiene un estado HTTP seguro incluso cuando el valor recibido no es un Error. */
export function resolveErrorStatusCode(error: unknown): number {
  if (error instanceof OrderError) {
    return error.statusCode;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
  ) {
    return error.statusCode;
  }

  return 500;
}

/** Forma segura y consistente para serializar errores en un adaptador HTTP. */
export function toErrorResponse(error: unknown): {
  statusCode: number;
  body: Record<string, unknown>;
} {
  if (error instanceof OrderError) {
    return {
      statusCode: error.statusCode,
      body: error.toJSON(),
    };
  }

  return {
    statusCode: resolveErrorStatusCode(error),
    body: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error interno al procesar la solicitud.',
    },
  };
}