import {
  json,
  NextFunction,
  Request,
  RequestHandler,
  Response,
  Router,
} from 'express';
import {
  OrderConflictError,
  OrderError,
  OrderNotFoundError,
  OrderValidationError,
} from '../../../domain/errors/orderErrors';
import { Order } from '../../../domain/models/order';
import {
  CreateOrderRequest,
  UpdateOrderRequest,
} from '../../../domain/models/orderInputs';
import { OrderServicePort } from '../../../domain/ports/orderServicePort';

/**
 * El puerto de comandos no declara la consulta puntual porque las lecturas se
 * separan en su propio puerto. El adaptador HTTP compuesto recibe el servicio
 * completo, por lo que esta extensión estructural permite atender GET sin
 * acoplar el router a la clase concreta de aplicación.
 */
interface OrderReadService extends OrderServicePort {
  getOrder(orderId: string): Promise<Order>;
}

/**
 * Construye el router de comandos y consulta puntual de órdenes.
 *
 * El parser JSON se instala dentro del router para que los errores de sintaxis
 * lleguen al manejador local y se conviertan en HTTP 400 antes de invocar el
 * servicio. Todos los handlers asíncronos encaminan sus rechazos con next(),
 * requisito de Express 4.
 */
export function createOrdersRouter(service: OrderServicePort): Router {
  const router = Router();

  router.use(json());

  router.post(
    '/orders',
    asyncRoute(async (request, response) => {
      const order = await service.createOrder(
        request.body as CreateOrderRequest,
      );

      response
        .status(201)
        .location(`/orders/${order.orderId}`)
        .json(order);
    }),
  );

  router.get(
    '/orders/:id',
    asyncRoute(async (request, response) => {
      const readableService = resolveReadService(service);
      const order = await readableService.getOrder(request.params.id);

      response.status(200).json(order);
    }),
  );

  router.put(
    '/orders/:id',
    asyncRoute(async (request, response) => {
      const order = await service.updateOrder(
        request.params.id,
        request.body as UpdateOrderRequest,
      );

      response.status(200).json(order);
    }),
  );

  router.delete(
    '/orders/:id',
    asyncRoute(async (request, response) => {
      await service.deleteOrder(request.params.id);
      response.status(204).send();
    }),
  );

  router.use(
    (
      error: unknown,
      _request: Request,
      response: Response,
      next: NextFunction,
    ): void => {
      if (response.headersSent) {
        next(error);
        return;
      }

      if (error instanceof OrderNotFoundError) {
        response.status(404).json({ error: 'Orden no encontrada.' });
        return;
      }

      if (error instanceof OrderValidationError) {
        response.status(400).json({ error: error.message });
        return;
      }

      if (error instanceof OrderConflictError) {
        response.status(409).json({ error: error.message });
        return;
      }

      const bodyErrorStatus = getBodyParserErrorStatus(error);
      if (bodyErrorStatus !== null) {
        response.status(bodyErrorStatus).json({
          error:
            bodyErrorStatus === 400
              ? 'El cuerpo de la solicitud no contiene JSON válido.'
              : 'No fue posible interpretar el cuerpo de la solicitud.',
        });
        return;
      }

      if (error instanceof OrderError) {
        response
          .status(500)
          .json({ error: 'Error interno al procesar la orden.' });
        return;
      }

      response
        .status(500)
        .json({ error: 'Error interno del servidor.' });
    },
  );

  return router;
}

/**
 * Adapta un handler async al contrato de Express 4. Sin este puente, un
 * rechazo de promesa quedaría sin capturar y Express no invocaría su manejador
 * de errores.
 */
function asyncRoute(
  handler: (request: Request, response: Response) => Promise<void>,
): RequestHandler {
  return (request, response, next) => {
    void handler(request, response).catch(next);
  };
}

function resolveReadService(service: OrderServicePort): OrderReadService {
  const candidate = service as OrderServicePort &
    Partial<OrderReadService>;

  if (typeof candidate.getOrder !== 'function') {
    throw new Error(
      'El servicio de órdenes no expone la consulta por identificador.',
    );
  }

  return candidate as OrderReadService;
}

/**
 * body-parser adjunta un estado 4xx y un tipo `entity.*` a los fallos de
 * lectura del cuerpo. Se conserva ese estado cuando es seguro y se evita
 * devolver mensajes internos del parser al cliente.
 */
function getBodyParserErrorStatus(error: unknown): number | null {
  if (error === null || typeof error !== 'object') {
    return null;
  }

  const candidate = error as {
    status?: unknown;
    statusCode?: unknown;
    type?: unknown;
  };

  const rawStatus =
    typeof candidate.status === 'number'
      ? candidate.status
      : candidate.statusCode;

  if (
    typeof rawStatus !== 'number' ||
    rawStatus < 400 ||
    rawStatus >= 500
  ) {
    return null;
  }

  const isBodyParserError =
    error instanceof SyntaxError ||
    candidate.type === 'entity.parse.failed' ||
    (typeof candidate.type === 'string' &&
      candidate.type.startsWith('entity.'));

  return isBodyParserError ? rawStatus : null;
}