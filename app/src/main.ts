import { Server } from 'http';
import { OrderQueryService } from './application/services/orderQueryService';
import { OrderService } from './application/services/orderService';
import { loadEnv } from './infrastructure/config/env';
import { createApp } from './infrastructure/http/createApp';
import { createDynamoDbClient } from './infrastructure/persistence/dynamodb/dynamoDbClient';
import { DynamoOrderRepository } from './infrastructure/persistence/dynamodb/dynamoOrderRepository';

/** Servidor en ejecución junto con un cierre ordenado reutilizable en pruebas. */
export interface RunningApplication {
  readonly server: Server;
  readonly port: number;
  close(): Promise<void>;
}

/**
 * Carga configuración, compone la aplicación e inicia el servidor HTTP.
 *
 * Composición única del proceso: configuración -> cliente DynamoDB ->
 * repositorio -> casos de uso inyectados por constructor en la aplicación HTTP.
 * No se abre ninguna conexión ni se crea la tabla durante el arranque: el SDK
 * resuelve la red en la primera operación, así que el proceso queda escuchando
 * aunque DynamoDB o el endpoint local no estén disponibles.
 */
export function startServer(): RunningApplication {
  const env = loadEnv();
  const dynamoDbClient = createDynamoDbClient(env);
  const orderRepository = new DynamoOrderRepository(dynamoDbClient, env);

  const app = createApp({
    orderService: new OrderService(orderRepository),
    orderQueryService: new OrderQueryService(orderRepository),
  });

  const server = app.listen(env.port, () => {
    console.log(`[orders-api] escuchando en http://localhost:${env.port}`);
    console.log(
      `[orders-api] tabla DynamoDB: ${env.tableName} (${env.awsRegion})`,
    );
    for (const warning of env.warnings) {
      console.warn(`[orders-api] ${warning}`);
    }
  });

  const close = (): Promise<void> =>
    new Promise<void>((resolve, reject) => {
      server.close((error?: Error) => {
        dynamoDbClient.destroy();
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

  const shutdown = (signal: string): void => {
    console.log(`[orders-api] señal ${signal} recibida; cerrando servidor...`);
    close()
      .then(() => {
        process.exitCode = 0;
      })
      .catch((error: unknown) => {
        console.error('[orders-api] error al cerrar el servidor', error);
        process.exitCode = 1;
      });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));

  return { server, port: env.port, close };
}

if (require.main === module) {
  startServer();
}