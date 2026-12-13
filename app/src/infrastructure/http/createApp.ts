import express, { Express, NextFunction, Request, Response } from 'express';
import { OrderQueryServicePort } from '../../domain/ports/orderQueryServicePort';
import { OrderServicePort } from '../../domain/ports/orderServicePort';
import { createOrdersQueryRouter } from './routes/ordersQueryRouter';
import { createOrdersRouter } from './routes/ordersRouter';

/**
 * Puertos que la capa HTTP necesita para atender las peticiones.
 *
 * La composición concreta (DynamoDB, servicios de aplicación) se resuelve en
 * `main.ts`; aquí solo se declaran las dependencias para que la aplicación
 * pueda probarse con dobles en memoria sin abrir sockets ni credenciales AWS.
 */
export interface HttpAppDependencies {
  readonly orderService: OrderServicePort;
  readonly orderQueryService: OrderQueryServicePort;
}

/**
 * Compone la aplicación Express: health check, routers de órdenes y
 * manejadores terminales de 404 y error.
 *
 * El router de consultas se monta primero para que `GET /orders` se resuelva
 * antes de las rutas con parámetro de `ordersRouter` (`GET /orders/:id`).
 * Ninguna ruta depende de una conexión activa con DynamoDB: el cliente del
 * SDK es perezoso y la tabla se crea fuera de este proceso.
 */
export function createApp(dependencies: HttpAppDependencies): Express {
  const app = express();

  app.disable('x-powered-by');

  app.get('/health', (_request: Request, response: Response): void => {
    response.status(200).json({ status: 'ok' });
  });

  app.use(createOrdersQueryRouter(dependencies.orderQueryService));
  app.use(createOrdersRouter(dependencies.orderService));

  app.use((request: Request, response: Response): void => {
    response.status(404).json({
      error: 'NotFound',
      message: `Ruta no encontrada: ${request.method} ${request.originalUrl}`,
    });
  });

  app.use(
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
      const message =
        error instanceof Error ? error.message : 'Error interno del servidor.';
      response.status(500).json({ error: 'InternalServerError', message });
    },
  );

  return app;
}

export default createApp;