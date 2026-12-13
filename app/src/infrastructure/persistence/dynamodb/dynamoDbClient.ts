/**
 * Adaptador de infraestructura para el cliente de DynamoDB.
 *
 * Encapsula la construcción del cliente documental y concentra la
 * configuración del SDK en un único punto. El constructor no abre conexiones,
 * no valida credenciales contra AWS ni crea tablas: la primera operación
 * enviada es la que resuelve credenciales y establece comunicación.
 */

import {
  DynamoDBClient as AwsDynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Env, loadEnv } from '../../config/env';

export const DEFAULT_DYNAMODB_MAX_ATTEMPTS = 3;

/**
 * Traduce la configuración validada de la aplicación a la configuración del
 * SDK. Las credenciales solo se fijan cuando fueron provistas por entorno; en
 * caso contrario se respeta la cadena estándar de proveedores de AWS.
 */
export function buildDynamoDbClientConfig(env: Env): DynamoDBClientConfig {
  const config: DynamoDBClientConfig = {
    region: env.awsRegion,
    maxAttempts: DEFAULT_DYNAMODB_MAX_ATTEMPTS,
  };

  if (
    env.dynamodbEndpoint !== undefined &&
    env.dynamodbEndpoint.trim() !== ''
  ) {
    config.endpoint = env.dynamodbEndpoint;
  }

  if (env.credentials !== undefined) {
    config.credentials = {
      accessKeyId: env.credentials.accessKeyId,
      secretAccessKey: env.credentials.secretAccessKey,
      ...(env.credentials.sessionToken !== undefined
        ? { sessionToken: env.credentials.sessionToken }
        : {}),
    };
  }

  return config;
}

/**
 * Fachada mínima sobre DynamoDBDocumentClient.
 *
 * El método send acepta comandos del módulo lib-dynamodb y delega su
 * ejecución en el cliente documental, que se encarga de convertir entre los
 * objetos JavaScript del dominio y el formato AttributeValue de DynamoDB.
 */
export class DynamoDbClient {
  public readonly tableName: string;
  public readonly region: string;
  public readonly endpoint?: string;

  private readonly rawClient: AwsDynamoDBClient;
  private readonly documentClient: DynamoDBDocumentClient;

  constructor(env: Env = loadEnv()) {
    this.tableName = env.tableName;
    this.region = env.awsRegion;
    this.endpoint = env.dynamodbEndpoint;

    this.rawClient = new AwsDynamoDBClient(buildDynamoDbClientConfig(env));
    this.documentClient = DynamoDBDocumentClient.from(this.rawClient, {
      marshallOptions: {
        removeUndefinedValues: true,
        convertClassInstanceToMap: false,
      },
      unmarshallOptions: {
        wrapNumbers: false,
      },
    });
  }

  /**
   * Ejecuta un comando del SDK sin exponer los detalles de traducción del
   * cliente documental a los repositorios.
   */
  send(command: unknown): Promise<any> {
    return this.documentClient.send(command as never);
  }

  getDocumentClient(): DynamoDBDocumentClient {
    return this.documentClient;
  }

  getRawClient(): AwsDynamoDBClient {
    return this.rawClient;
  }

  getTableName(): string {
    return this.tableName;
  }

  getRegion(): string {
    return this.region;
  }

  getEndpoint(): string | undefined {
    return this.endpoint;
  }

  /** Libera los recursos HTTP del SDK al detener el proceso. */
  destroy(): void {
    this.documentClient.destroy();
  }
}

/**
 * Punto de composición del adaptador. No realiza operaciones de red: el
 * cliente queda listo para usarse y los fallos de conectividad se observan
 * recién al ejecutar la primera operación de persistencia.
 */
export function createDynamoDbClient(env: Env = loadEnv()): DynamoDbClient {
  return new DynamoDbClient(env);
}

export default DynamoDbClient;