/**
 * Carga de configuración de entorno para la aplicación y sus adaptadores.
 *
 * La lectura es deliberadamente tolerante: ningún valor ausente o inválido
 * detiene el arranque del proceso. Los datos no secretos tienen valores por
 * defecto orientados a desarrollo local y las credenciales únicamente se
 * obtienen de variables de entorno, nunca del código fuente.
 */

export interface AwsCredentials {
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly sessionToken?: string;
}

/**
 * Configuración efectiva de la aplicación.
 *
 * Además de los nombres canónicos se exponen alias de lectura para que los
 * adaptadores puedan recibir este objeto sin conocer el detalle de las
 * variables de entorno utilizadas.
 */
export interface Env {
  readonly tableName: string;
  readonly dynamodbTableName: string;
  readonly awsRegion: string;
  readonly region: string;
  readonly dynamodbEndpoint?: string;
  readonly endpoint?: string;
  readonly port: number;
  readonly nodeEnv: string;
  readonly credentials?: AwsCredentials;
  readonly warnings: readonly string[];
}

export type Environment = Env;

export const DEFAULT_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
export const DEFAULT_DYNAMODB_ENDPOINT = 'http://localhost:8000';

const TABLE_NAME_PATTERN = /^[a-zA-Z0-9_.-]{3,255}$/;

function firstNonBlank(
  source: NodeJS.ProcessEnv,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim();
    }
  }
  return undefined;
}

function readPort(source: NodeJS.ProcessEnv, warnings: string[]): number {
  const rawPort = firstNonBlank(source, ['PORT', 'APP_PORT', 'HTTP_PORT']);
  if (rawPort === undefined) {
    return DEFAULT_PORT;
  }

  const parsedPort = Number(rawPort);
  if (
    !Number.isInteger(parsedPort) ||
    parsedPort < 1 ||
    parsedPort > 65535
  ) {
    warnings.push(
      `PORT="${rawPort}" no es un puerto válido; se utiliza ${DEFAULT_PORT}.`,
    );
    return DEFAULT_PORT;
  }
  return parsedPort;
}

function readTableName(
  source: NodeJS.ProcessEnv,
  warnings: string[],
): string {
  const candidate = firstNonBlank(source, [
    'ORDERS_TABLE_NAME',
    'DYNAMODB_TABLE_NAME',
    'TABLE_NAME',
    'AWS_DYNAMODB_TABLE_NAME',
  ]);

  if (candidate === undefined) {
    return DEFAULT_ORDERS_TABLE_NAME;
  }
  if (!TABLE_NAME_PATTERN.test(candidate)) {
    warnings.push(
      `El nombre de tabla "${candidate}" no cumple el formato de DynamoDB; se utiliza "${DEFAULT_ORDERS_TABLE_NAME}".`,
    );
    return DEFAULT_ORDERS_TABLE_NAME;
  }
  return candidate;
}

function readEndpoint(
  source: NodeJS.ProcessEnv,
  warnings: string[],
): string | undefined {
  const candidate = firstNonBlank(source, [
    'DYNAMODB_ENDPOINT',
    'AWS_ENDPOINT_URL_DYNAMODB',
    'AWS_ENDPOINT_URL',
  ]);

  if (candidate === undefined) {
    return DEFAULT_DYNAMODB_ENDPOINT;
  }

  const normalized = candidate.toLowerCase();
  if (normalized === 'aws' || normalized === 'default') {
    return undefined;
  }

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('Unsupported protocol');
    }
    return candidate;
  } catch {
    warnings.push(
      `DYNAMODB_ENDPOINT="${candidate}" no es una URL HTTP válida; se utiliza ${DEFAULT_DYNAMODB_ENDPOINT}.`,
    );
    return DEFAULT_DYNAMODB_ENDPOINT;
  }
}

function readCredentials(
  source: NodeJS.ProcessEnv,
  warnings: string[],
): AwsCredentials | undefined {
  const accessKeyId = firstNonBlank(source, ['AWS_ACCESS_KEY_ID']);
  const secretAccessKey = firstNonBlank(source, ['AWS_SECRET_ACCESS_KEY']);
  const sessionToken = firstNonBlank(source, ['AWS_SESSION_TOKEN']);

  if (accessKeyId === undefined && secretAccessKey === undefined) {
    return undefined;
  }
  if (accessKeyId === undefined || secretAccessKey === undefined) {
    warnings.push(
      'Las credenciales AWS están incompletas; se ignora el par parcial y se delega en la cadena de proveedores del SDK.',
    );
    return undefined;
  }

  return sessionToken === undefined
    ? { accessKeyId, secretAccessKey }
    : { accessKeyId, secretAccessKey, sessionToken };
}

/**
 * Construye la configuración efectiva sin lanzar excepciones.
 *
 * Las credenciales incompletas y los valores inválidos se reportan como
 * advertencias para que el proceso pueda arrancar; la validación estricta de
 * conectividad corresponde al primer uso real del cliente DynamoDB.
 */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const warnings: string[] = [];
  const port = readPort(source, warnings);
  const tableName = readTableName(source, warnings);
  const awsRegion =
    firstNonBlank(source, ['AWS_REGION', 'AWS_DEFAULT_REGION']) ??
    DEFAULT_AWS_REGION;
  const dynamodbEndpoint = readEndpoint(source, warnings);
  const nodeEnv = firstNonBlank(source, ['NODE_ENV']) ?? 'development';
  const credentials = readCredentials(source, warnings);

  return {
    tableName,
    dynamodbTableName: tableName,
    awsRegion,
    region: awsRegion,
    dynamodbEndpoint,
    endpoint: dynamodbEndpoint,
    port,
    nodeEnv,
    credentials,
    warnings,
  };
}

/**
 * Devuelve las advertencias acumuladas durante la carga junto con las
 * inconsistencias estructurales que todavía pudiera tener la configuración.
 */
export function validateEnv(env: Env): string[] {
  const issues: string[] = [...env.warnings];

  if (!Number.isInteger(env.port) || env.port < 1 || env.port > 65535) {
    issues.push(`El puerto configurado (${env.port}) está fuera de rango.`);
  }
  if (env.awsRegion.trim() === '') {
    issues.push('La región AWS no puede estar vacía.');
  }
  if (env.tableName.trim() === '') {
    issues.push('El nombre de la tabla de órdenes no puede estar vacío.');
  }

  return issues;
}

let cachedEnv: Env | undefined;

/** Obtiene una única instancia de configuración para el proceso actual. */
export function getEnv(): Env {
  if (cachedEnv === undefined) {
    cachedEnv = loadEnv();
  }
  return cachedEnv;
}

/** Permite a las pruebas aislar cambios de process.env entre casos. */
export function resetEnvCache(): void {
  cachedEnv = undefined;
}

export default loadEnv;