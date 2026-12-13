import { Request, Response, Router } from 'express';
import { ListOrdersQuery } from '../../../domain/models/orderInputs';
import { OrderQueryServicePort } from '../../../domain/ports/orderQueryServicePort';

/**
 * Adaptador HTTP de las consultas de órdenes.
 *
 * La ruta traduce los query params al contrato del caso de uso y mantiene
 * fuera de la capa de aplicación cualquier detalle de Express. Los errores
 * de validación se responden como 400 y cualquier fallo inesperado como 500,
 * sin filtrar mensajes internos del repositorio.
 */
export function createOrdersQueryRouter(
  service: OrderQueryServicePort,
): Router {
  const router = Router();

  router.get('/orders', (request: Request, response: Response): void => {
    void handleListOrders(service, request, response);
  });

  return router;
}

async function handleListOrders(
  service: OrderQueryServicePort,
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const query: ListOrdersQuery = {};

    const limit = readLimit(request.query.limit);
    if (limit !== undefined) {
      query.limit = limit;
    }

    const cursor = readCursor(request.query.cursor);
    if (cursor !== undefined) {
      query.cursor = cursor;
    }

    const page = await service.listOrders(query);
    response.status(200).json(page);
  } catch (error) {
    sendRouteError(response, error);
  }
}

function readLimit(rawLimit: unknown): number | undefined {
  if (rawLimit === undefined) {
    return undefined;
  }

  if (typeof rawLimit !== 'string' || rawLimit.trim() === '') {
    throw createQueryValidationError(
      'El parámetro limit debe ser un número entero.',
    );
  }

  const normalized = rawLimit.trim();
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(normalized)) {
    throw createQueryValidationError(
      'El parámetro limit debe ser un número entero.',
    );
  }

  return Number(normalized);
}

function readCursor(rawCursor: unknown): string | undefined {
  if (rawCursor === undefined) {
    return undefined;
  }

  if (typeof rawCursor !== 'string') {
    throw createQueryValidationError(
      'El parámetro cursor debe tener un único valor.',
    );
  }

  return rawCursor;
}

function createQueryValidationError(message: string): Error {
  const error = new Error(message);
  error.name = 'ValidationError';
  return error;
}

function sendRouteError(response: Response, error: unknown): void {
  if (isValidationError(error)) {
    const message =
      error instanceof Error && error.message !== ''
        ? error.message
        : 'La consulta de órdenes no es válida.';

    response.status(400).json({
      error: 'ValidationError',
      message,
    });
    return;
  }

  console.error('[orders-query] No fue posible listar las órdenes.', error);
  response.status(500).json({
    error: 'InternalServerError',
    message: 'No fue posible listar las órdenes.',
  });
}

function isValidationError(error: unknown): boolean {
  if (error === null || typeof error !== 'object') {
    return false;
  }

  const candidate = error as {
    name?: unknown;
    code?: unknown;
    status?: unknown;
    statusCode?: unknown;
  };

  return (
    candidate.name === 'ValidationError' ||
    candidate.code === 'VALIDATION_ERROR' ||
    candidate.code === 'ValidationError' ||
    candidate.status === 400 ||
    candidate.statusCode === 400
  );
}