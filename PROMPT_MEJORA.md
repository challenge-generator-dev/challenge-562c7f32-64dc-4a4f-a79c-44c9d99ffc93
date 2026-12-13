# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `app/src/infrastructure/persistence/dynamodb/dynamoOrderRepository.ts` — La pieza p2 (Adaptador de persistencia DynamoDB con condiciones de existencia y traducción de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/services/orderService.ts` — La pieza p3 (Reglas de negocio de órdenes: validación, cálculo de total y ciclo de vida, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/services/orderQueryService.ts` — La pieza p5 (Optimización de consultas con paginación acotada y cursor opaco, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `app` | `app/` | practice, chapter | server | Node | Express, DynamoDB |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate` — componente `infra` (support).
3. `cd app && npm install --no-audit --no-fund && npm run build` — componente `app` (practice, chapter).

### Contratos entre componentes

- `app` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders/:id`
  - `PUT /orders/:id`
  - `DELETE /orders/:id`
  - `GET /orders`

## Como saber que terminaste

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e matriz-5)

### Misión / candidato
Persistir y consultar ordenes

### Reto
- Tema: CRUD de ordenes sobre DynamoDB
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de CRUD de órdenes en DynamoDB
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de la tabla DynamoDB — objetivo: Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las órdenes. — entregable (NO resolver): Tabla DynamoDB declarada en Terraform y adaptador de persistencia de órdenes implementado y cubierto por su prueba de aceptación.
- Fase 2: Implementación de la API REST para operaciones CRUD — objetivo: Implementar los endpoints de la API REST para crear, leer, actualizar y eliminar órdenes. — entregable (NO resolver): API REST implementada con endpoints para operaciones CRUD sobre la tabla DynamoDB.
- Fase 3: Optimización y pruebas de la API REST — objetivo: Optimizar el rendimiento de la API REST y realizar pruebas exhaustivas. — entregable (NO resolver): Endpoint de listado paginado de órdenes con límite y cursor, respaldado por un servicio de consulta probado, más la suite de aceptación completa de las fases f1 a f3.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: app/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@types/supertest": "7.2.1",
    "express": "4.22.3"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: app/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: app/src/domain/models/order.ts ===
/**
 * Modelos del dominio de pedidos.
 *
 * Este módulo concentra el vocabulario del negocio: el estado permitido de
 * una orden, sus líneas de detalle y la entidad completa que viaja entre
 * capas. No depende de Express, del SDK de DynamoDB ni de variables de
 * entorno; es la pieza más estable de la arquitectura hexagonal.
 */

/** Estados válidos del ciclo de vida de una orden. */
export type OrderStatus = 'pendiente' | 'procesada' | 'cancelada';

/** Catálogo inmutable de estados aceptado por las reglas del negocio. */
export const ORDER_STATUSES: readonly OrderStatus[] = [
  'pendiente',
  'procesada',
  'cancelada',
];

/** Estado inicial asignado por el servidor al registrar una orden. */
export const DEFAULT_ORDER_STATUS: OrderStatus = 'pendiente';

/**
 * Línea de detalle de una orden ya persistida.
 * Los importes se conservan como números decimales en la moneda del dominio.
 */
export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Entidad principal del agregado de pedidos.
 *
 * `status` se expone como string para respetar el contrato HTTP, pero toda
 * escritura debe pasar por {@link isOrderStatus} antes de asignar un valor.
 * Las fechas viajan serializadas en ISO 8601.
 */
export interface Order {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  status: string;
  total: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Type guard de estado. Evita comparaciones sueltas contra literales y
 * centraliza la regla de validación exigida por el dominio.
 */
export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

/** Redondea un importe a dos decimales sin arrastrar ruido de punto flotante. */
export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/** Subtotal de una línea: cantidad por precio unitario, redondeado. */
export function calculateLineSubtotal(item: OrderItem): number {
  return roundMoney(item.quantity * item.unitPrice);
}

/**
 * Calcula el total de la orden en el servidor a partir de sus líneas.
 * Nunca se acepta un total enviado por el cliente: es una regla del dominio.
 */
export function calculateOrderTotal(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );
  return roundMoney(total);
}

// === ARCHIVO: app/src/domain/models/orderInputs.ts ===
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

// === ARCHIVO: app/src/domain/models/orderPage.ts ===
import { Order } from './order';

/**
 * Página de resultados del listado de órdenes.
 *
 * `nextToken` es un cursor opaco (base64url) que el cliente reenvía como
 * query param `cursor` para obtener la siguiente página. Su ausencia indica
 * que no hay más resultados.
 */
export interface OrderPage {
  items: Order[];
  nextToken?: string;
}

/**
 * Construye una página garantizando el contrato: `items` siempre es un
 * arreglo y `nextToken` solo aparece cuando existe una continuación real.
 */
export function buildOrderPage(
  items: readonly Order[],
  nextToken?: string,
): OrderPage {
  const page: OrderPage = { items: [...items] };
  if (nextToken !== undefined && nextToken !== '') {
    page.nextToken = nextToken;
  }
  return page;
}

/** Página vacía reutilizable para respuestas sin resultados. */
export function emptyOrderPage(): OrderPage {
  return { items: [] };
}

/** Indica si la página ofrece una continuación navegable. */
export function hasNextPage(page: OrderPage): boolean {
  return page.nextToken !== undefined && page.nextToken !== '';
}

// === ARCHIVO: app/src/domain/ports/orderRepository.ts ===
import { Order } from '../models/order';
import { OrderPage } from '../models/orderPage';

/**
 * Puerto de persistencia del agregado de órdenes.
 *
 * El dominio define el contrato y la infraestructura lo implementa. Las
 * escrituras del adaptador deben usar condiciones de existencia sobre
 * `orderId` para no sobrescribir órdenes ajenas ni crear duplicados, y deben
 * traducir los fallos del SDK a errores del dominio sin filtrar detalles de
 * AWS hacia la capa HTTP.
 */
export interface OrderRepository {
  /**
   * Persiste una orden nueva. Debe fallar si el `orderId` ya existe
   * (equivalente a attribute_not_exists en la implementación DynamoDB).
   */
  create(order: Order): Promise<void>;

  /** Recupera una orden por su clave; retorna null si no existe. */
  findById(orderId: string): Promise<Order | null>;

  /**
   * Actualiza una orden existente. Debe fallar si el `orderId` no existe
   * (equivalente a attribute_exists en la implementación DynamoDB).
   */
  update(order: Order): Promise<void>;

  /** Elimina una orden existente; la ausencia debe reportarse como error. */
  delete(orderId: string): Promise<void>;

  /**
   * Lista órdenes con paginación acotada. `limit` ya viene normalizado por
   * los casos de uso y `cursor` es el token opaco de la página anterior.
   */
  list(limit: number, cursor?: string): Promise<OrderPage>;
}

/** Token de inyección para enlazar el puerto con su adaptador concreto. */
export const ORDER_REPOSITORY = Symbol('OrderRepository');

// === ARCHIVO: app/src/domain/ports/orderServicePort.ts ===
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

// === ARCHIVO: app/src/domain/ports/orderQueryServicePort.ts ===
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

// === ARCHIVO: app/src/infrastructure/persistence/dynamodb/dynamoOrderRepository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';

import {
  OrderConflictError,
  OrderError,
  OrderNotFoundError,
} from '../../../domain/errors/orderErrors';
import { Order, OrderItem } from '../../../domain/models/order';
import { OrderPage, buildOrderPage } from '../../../domain/models/orderPage';
import { OrderRepository } from '../../../domain/ports/orderRepository';
import { Env } from '../../config/env';
import { DynamoDbClient } from './dynamoDbClient';

const CONDITIONAL_CHECK_FAILED = 'ConditionalCheckFailedException';
const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_PAGE_LIMIT = 20;

interface DynamoDocumentSender {
  send(command: unknown): Promise<any>;
}

type ErrorBaseConstructor = new (message: string) => Error;
type OrderErrorConstructor = new (reference: string) => OrderError;

const OrderErrorBase = OrderError as unknown as ErrorBaseConstructor;
const OrderNotFoundErrorType = OrderNotFoundError as unknown as OrderErrorConstructor;
const OrderConflictErrorType = OrderConflictError as unknown as OrderErrorConstructor;

/**
 * Error de infraestructura que encapsula los fallos del SDK de DynamoDB.
 * El mensaje es seguro para la capa HTTP; la causa cruda queda solo para logs.
 */
export class PersistenceError extends OrderErrorBase {
  readonly code = 'PERSISTENCE_ERROR';
  readonly cause?: unknown;

  constructor(
    message = 'No fue posible completar la operación de persistencia.',
    cause?: unknown,
  ) {
    super(message);
    this.name = 'PersistenceError';
    this.cause = cause;
  }
}

/**
 * Adaptador de salida que implementa {@link OrderRepository} sobre una tabla
 * DynamoDB cuya clave de partición es orderId.
 *
 * Recibe por constructor un cliente con operación `send` (o un envoltorio que
 * lo exponga) y el nombre de la tabla, de modo que las pruebas pueden inyectar
 * un doble sin credenciales ni red. Las escrituras son condicionales para no
 * crear duplicados ni modificar órdenes ajenas, y los errores del SDK se
 * traducen a errores del dominio antes de cruzar la frontera de persistencia.
 */
export class DynamoOrderRepository implements OrderRepository {
  private readonly sender: DynamoDocumentSender;
  private readonly tableName: string;

  constructor(client: DynamoDbClient, tableNameOrEnv?: string | Env) {
    this.sender = resolveSender(client);
    this.tableName = resolveTableName(tableNameOrEnv);
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async update(order: Order): Promise<void>;
  async update(orderId: string, changes: Partial<Order>): Promise<void>;
  async update(
    orderOrId: Order | string,
    changes: Partial<Order> = {},
  ): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  async list(limit: number, cursor?: string): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  /** Alias de consulta paginada para consumidores que nombran la operación así. */
  async queryPage(limit: number, cursor?: string): Promise<OrderPage> {
    throw new Error('TODO(reto): queryPage');
  }

  private async mergeExistingOrder(
    orderId: string,
    changes: Partial<Order>,
  ): Promise<Order> {
    throw new Error('TODO(reto): mergeExistingOrder');
  }
}

function resolveSender(client: DynamoDbClient): DynamoDocumentSender {
  const candidate = client as unknown as Record<string, unknown>;

  if (typeof candidate?.send === 'function') {
    return candidate as unknown as DynamoDocumentSender;
  }

  const nestedKeys = [
    'documentClient',
    'docClient',
    'dynamoDocumentClient',
    'client',
  ];
  for (const key of nestedKeys) {
    const nested = candidate?.[key];
    if (isRecord(nested) && typeof nested.send === 'function') {
      return nested as unknown as DynamoDocumentSender;
    }
  }

  const accessorKeys = ['getClient', 'getDocumentClient', 'resolve'];
  for (const key of accessorKeys) {
    const accessor = candidate?.[key];
    if (typeof accessor === 'function') {
      const resolved = (accessor as () => unknown).call(client);
      if (isRecord(resolved) && typeof resolved.send === 'function') {
        return resolved as unknown as DynamoDocumentSender;
      }
    }
  }

  throw new Error(
    'El cliente DynamoDB inyectado no expone una operación send utilizable.',
  );
}

function resolveTableName(source?: string | Env): string {
  if (typeof source === 'string' && source.trim() !== '') {
    return source.trim();
  }

  if (source !== undefined) {
    const configured = readTableName(
      source as unknown as Record<string, unknown>,
    );
    if (configured !== undefined) {
      return configured;
    }
  }

  const fromEnvironment =
    process.env.ORDERS_TABLE_NAME ?? process.env.DYNAMODB_TABLE_NAME;
  if (fromEnvironment !== undefined && fromEnvironment.trim() !== '') {
    return fromEnvironment.trim();
  }

  return DEFAULT_TABLE_NAME;
}

function readTableName(
  record: Record<string, unknown>,
): string | undefined {
  const preferredKeys = [
    'ordersTableName',
    'orderTableName',
    'dynamoDbTableName',
    'dynamodbTableName',
    'dynamoTableName',
    'ordersTable',
    'tableName',
  ];

  for (const key of preferredKeys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim();
    }
  }

  for (const [key, value] of Object.entries(record)) {
    if (
      typeof value === 'string' &&
      value.trim() !== '' &&
      key.toLowerCase().includes('table')
    ) {
      return value.trim();
    }
  }

  return undefined;
}

function applyOrderChanges(
  order: Order,
  changes: Partial<Order>,
): Order {
  return {
    orderId: order.orderId,
    customerId: changes.customerId ?? order.customerId,
    items:
      changes.items !== undefined
        ? changes.items.map(copyOrderItem)
        : order.items,
    status: changes.status ?? order.status,
    total: changes.total ?? order.total,
    createdAt: changes.createdAt ?? order.createdAt,
    updatedAt: changes.updatedAt ?? order.updatedAt,
  };
}

function toItem(order: Order): Record<string, unknown> {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    items: order.items.map(copyOrderItem),
    status: order.status,
    total: order.total,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

function toOrder(item: Record<string, unknown>): Order {
  const orderId = readString(item.orderId);
  const customerId = readString(item.customerId);

  if (orderId === undefined || customerId === undefined) {
    throw new PersistenceError(
      'Se encontró un registro de orden con una clave inválida.',
    );
  }

  return {
    orderId,
    customerId,
    items: toOrderItems(item.items),
    status: readString(item.status) ?? 'pendiente',
    total: readNumber(item.total),
    createdAt: readString(item.createdAt) ?? '',
    updatedAt: readString(item.updatedAt) ?? '',
  };
}

function toOrderItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((entry) => {
    const record = isRecord(entry) ? entry : {};
    return {
      productId: readString(record.productId) ?? '',
      quantity: readNumber(record.quantity),
      unitPrice: readNumber(record.unitPrice),
    };
  });
}

function copyOrderItem(item: OrderItem): OrderItem {
  return {
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  };
}

function encodeCursor(
  key: Record<string, unknown> | undefined,
): string | undefined {
  if (key === undefined || Object.keys(key).length === 0) {
    return undefined;
  }
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

function decodeCursor(
  cursor?: string,
): Record<string, unknown> | undefined {
  if (cursor === undefined || cursor.trim() === '') {
    return undefined;
  }

  try {
    const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
    const parsed: unknown = JSON.parse(decoded);
    return isRecord(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (!isRecord(error)) {
    return false;
  }

  const name = error.name;
  const code = error.Code ?? error.code ?? error.__type;
  return (
    name === CONDITIONAL_CHECK_FAILED ||
    code === CONDITIONAL_CHECK_FAILED ||
    code === 'ConditionalCheckFailed'
  );
}

function asPersistenceError(
  operation: string,
  cause: unknown,
): PersistenceError {
  if (cause instanceof PersistenceError) {
    return cause;
  }
  return new PersistenceError(
    `No fue posible ${operation} en el almacén de órdenes.`,
    cause,
  );
}

function orderNotFound(orderId: string): OrderError {
  return new OrderNotFoundErrorType(orderId);
}

function orderConflict(message: string): OrderError {
  return new OrderConflictErrorType(message);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function readNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: app/src/application/services/orderService.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';
import {
  OrderConflictError,
  OrderNotFoundError,
  OrderValidationError,
} from '../../domain/errors/orderErrors';
import { Order, OrderItem, OrderStatus } from '../../domain/models/order';
import {
  CreateOrderRequest,
  UpdateOrderRequest,
} from '../../domain/models/orderInputs';
import { OrderRepository } from '../../domain/ports/orderRepository';
import { OrderServicePort } from '../../domain/ports/orderServicePort';

const INITIAL_STATUS: OrderStatus = 'pendiente';
const VALID_STATUSES: readonly OrderStatus[] = [
  'pendiente',
  'procesada',
  'cancelada',
];

/**
 * Casos de uso de escritura y consulta puntual de órdenes.
 *
 * La clase concentra las reglas que no pertenecen ni al adaptador HTTP ni al
 * repositorio: validación de entrada, cálculo del total, identidad, fechas y
 * transiciones permitidas. El repositorio se recibe por constructor para que
 * las pruebas puedan sustituirlo por un doble en memoria.
 */
export class OrderService implements OrderServicePort {
  constructor(private readonly orderRepository: OrderRepository) {}

  /**
   * Valida la orden, calcula sus importes en el servidor y la persiste con
   * identidad, fechas y estado inicial propios. El cliente nunca decide el
   * total ni el estado inicial.
   */
  async createOrder(request: CreateOrderRequest): Promise<Order> {
    throw new Error('TODO(reto): createOrder');
  }

  /** Recupera una orden o traduce su ausencia a un error de dominio. */
  async getOrder(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getOrder');
  }

  /**
   * Aplica cambios parciales únicamente mientras la orden siga pendiente.
   * Los cambios de ítems recalculan el total y cualquier estado solicitado
   * debe pertenecer al catálogo del dominio.
   */
  async updateOrder(
    orderId: string,
    request: UpdateOrderRequest,
  ): Promise<Order> {
    throw new Error('TODO(reto): updateOrder');
  }

  /**
   * Delega el borrado en el puerto. El contrato del repositorio exige que la
   * ausencia de la orden se reporte como error, por lo que aquí no se hace
   * una lectura adicional que duplique esa responsabilidad.
   */
  async deleteOrder(orderId: string): Promise<void> {
    throw new Error('TODO(reto): deleteOrder');
  }

  private async findOrderOrThrow(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): findOrderOrThrow');
  }
}

function normalizeCustomerId(rawCustomerId: unknown): string {
  if (
    typeof rawCustomerId !== 'string' ||
    rawCustomerId.trim() === ''
  ) {
    throw new OrderValidationError(
      'El cliente de la orden es obligatorio y debe ser un texto no vacío.',
    );
  }

  return rawCustomerId.trim();
}

/**
 * Valida y clona las líneas recibidas. Trabajar sobre una copia evita que una
 * mutación posterior del cuerpo HTTP altere una orden ya construida.
 */
function normalizeItems(rawItems: unknown): OrderItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new OrderValidationError(
      'La orden debe incluir al menos un ítem.',
    );
  }

  return rawItems.map((rawItem, index) => normalizeItem(rawItem, index));
}

function normalizeItem(rawItem: unknown, index: number): OrderItem {
  if (rawItem === null || typeof rawItem !== 'object') {
    throw new OrderValidationError(
      `El ítem en la posición ${index} no es válido.`,
    );
  }

  const candidate = rawItem as Partial<OrderItem>;

  if (
    typeof candidate.productId !== 'string' ||
    candidate.productId.trim() === ''
  ) {
    throw new OrderValidationError(
      `El producto del ítem en la posición ${index} es obligatorio.`,
    );
  }

  if (
    typeof candidate.quantity !== 'number' ||
    !Number.isFinite(candidate.quantity) ||
    !Number.isSafeInteger(candidate.quantity) ||
    candidate.quantity <= 0
  ) {
    throw new OrderValidationError(
      `La cantidad del ítem en la posición ${index} debe ser un entero positivo.`,
    );
  }

  if (
    typeof candidate.unitPrice !== 'number' ||
    !Number.isFinite(candidate.unitPrice) ||
    candidate.unitPrice <= 0
  ) {
    throw new OrderValidationError(
      `El precio unitario del ítem en la posición ${index} debe ser positivo.`,
    );
  }

  return {
    productId: candidate.productId.trim(),
    quantity: candidate.quantity,
    unitPrice: candidate.unitPrice,
  };
}

function calculateOrderTotal(items: readonly OrderItem[]): number {
  const total = items.reduce(
    (accumulator, item) =>
      accumulator + roundMoney(item.quantity * item.unitPrice),
    0,
  );

  return roundMoney(total);
}

function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function normalizeOrderStatus(rawStatus: unknown): OrderStatus {
  if (
    typeof rawStatus !== 'string' ||
    !(VALID_STATUSES as readonly string[]).includes(rawStatus)
  ) {
    throw new OrderValidationError(
      `El estado de la orden debe ser uno de: ${VALID_STATUSES.join(', ')}.`,
    );
  }

  return rawStatus as OrderStatus;
}

function isPendingStatus(status: string): boolean {
  return (
    status === 'pendiente' ||
    status === 'PENDING' ||
    status === 'pending'
  );
}

// === ARCHIVO: app/src/infrastructure/http/routes/ordersRouter.ts ===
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

// === ARCHIVO: app/src/application/services/orderQueryService.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderNotFoundError } from '../../domain/errors/orderErrors';
import { Order } from '../../domain/models/order';
import {
  DEFAULT_PAGE_LIMIT,
  ListOrdersQuery,
  MAX_PAGE_LIMIT,
} from '../../domain/models/orderInputs';
import {
  OrderPage,
  buildOrderPage,
} from '../../domain/models/orderPage';
import { OrderQueryServicePort } from '../../domain/ports/orderQueryServicePort';
import { OrderRepository } from '../../domain/ports/orderRepository';

/**
 * Error de validación de las consultas. Expone código y estado HTTP para
 * que el adaptador de entrada pueda responder 400 sin acoplarse al servicio.
 */
export class ValidationError extends Error {
  readonly code = 'VALIDATION_ERROR';
  readonly statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Casos de uso de lectura de órdenes.
 *
 * El servicio valida y acota la consulta antes de tocar persistencia: un
 * límite fuera de rango o un cursor corrupto nunca llega al repositorio. La
 * página se construye con el contrato del dominio para no devolver más
 * elementos que el límite ni un nextToken vacío.
 */
export class OrderQueryService implements OrderQueryServicePort {
  constructor(private readonly orderRepository: OrderRepository) {}

  async getOrder(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getOrder');
  }

  async listOrders(query: ListOrdersQuery = {}): Promise<OrderPage> {
    throw new Error('TODO(reto): listOrders');
  }
}

function resolveLimit(rawLimit: number | undefined): number {
  if (rawLimit === undefined) {
    return DEFAULT_PAGE_LIMIT;
  }

  if (
    typeof rawLimit !== 'number' ||
    !Number.isFinite(rawLimit) ||
    !Number.isInteger(rawLimit) ||
    rawLimit < 1 ||
    rawLimit > MAX_PAGE_LIMIT
  ) {
    throw new ValidationError(
      `El límite debe ser un entero entre 1 y ${MAX_PAGE_LIMIT}.`,
    );
  }

  return rawLimit;
}

function resolveCursor(rawCursor: string | undefined): string | undefined {
  if (rawCursor === undefined) {
    return undefined;
  }

  if (typeof rawCursor !== 'string') {
    throw new ValidationError('El cursor de paginación no es válido.');
  }

  const cursor = rawCursor.trim();
  if (cursor === '') {
    return undefined;
  }

  if (!isDecodableOpaqueCursor(cursor)) {
    throw new ValidationError(
      'El cursor de paginación no puede decodificarse.',
    );
  }

  return cursor;
}

/**
 * El cursor es opaco para el cliente, pero debe ser un base64url válido cuyo
 * contenido sea un objeto JSON. El adaptador DynamoDB podrá interpretarlo
 * como clave de continuación; cualquier otro contenido se rechaza como 400.
 */
function isDecodableOpaqueCursor(cursor: string): boolean {
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(cursor)) {
    return false;
  }

  const unpadded = cursor.replace(/=+$/, '');
  if (unpadded.length === 0 || unpadded.length % 4 === 1) {
    return false;
  }

  try {
    const decoded = Buffer.from(unpadded, 'base64url');
    if (
      decoded.length === 0 ||
      decoded.toString('base64url') !== unpadded
    ) {
      return false;
    }

    const payload: unknown = JSON.parse(decoded.toString('utf8'));
    return (
      payload !== null &&
      typeof payload === 'object' &&
      !Array.isArray(payload)
    );
  } catch {
    return false;
  }
}

// === ARCHIVO: app/src/infrastructure/http/routes/ordersQueryRouter.ts ===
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

// === ARCHIVO: app/src/acceptance/f1.test.ts ===
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

import { OrderNotFoundError } from '../domain/errors/orderErrors';
import { Order } from '../domain/models/order';
import { DynamoDbClient } from '../infrastructure/persistence/dynamodb/dynamoDbClient';
import {
  DynamoOrderRepository,
  PersistenceError,
} from '../infrastructure/persistence/dynamodb/dynamoOrderRepository';

type SendHandler = (command: unknown) => Promise<unknown>;

class FakeDynamoDbClient {
  readonly sentCommands: unknown[] = [];

  constructor(private readonly handler: SendHandler) {}

  send(command: unknown): Promise<unknown> {
    this.sentCommands.push(command);
    return this.handler(command);
  }
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'o-1',
    customerId: 'c-1',
    items: [{ productId: 'p-1', quantity: 2, unitPrice: 10 }],
    status: 'pendiente',
    total: 20,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildRepository(handler: SendHandler): {
  repository: DynamoOrderRepository;
  client: FakeDynamoDbClient;
} {
  const client = new FakeDynamoDbClient(handler);
  const repository = new DynamoOrderRepository(
    client as unknown as DynamoDbClient,
    'orders-test',
  );
  return { repository, client };
}

function conditionalCheckFailed(): Error {
  const error = new Error('The conditional request failed');
  error.name = 'ConditionalCheckFailedException';
  return error;
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba que la operación fallara.');
}

describe('DynamoOrderRepository', () => {
  it('create persiste la orden y la devuelve', async () => {
    const order = buildOrder();
    const { repository, client } = buildRepository(async () => ({}));

    await expect(repository.create(order)).resolves.toBeUndefined();

    expect(client.sentCommands).toHaveLength(1);
    const command = client.sentCommands[0];
    expect(command).toBeInstanceOf(PutCommand);

    const input = (command as PutCommand).input;
    expect(input.TableName).toBe('orders-test');
    expect(input.Item).toEqual(order);
    expect(input.ConditionExpression).toBe(
      'attribute_not_exists(orderId)',
    );
  });

  it('findById retorna la orden existente', async () => {
    const storedOrder = buildOrder({ orderId: 'o-1' });
    const { repository, client } = buildRepository(async () => ({
      Item: { ...storedOrder },
    }));

    const result = await repository.findById('o-1');

    expect(result).toEqual(storedOrder);
    expect(client.sentCommands[0]).toBeInstanceOf(GetCommand);
    const input = (client.sentCommands[0] as GetCommand).input;
    expect(input.Key).toEqual({ orderId: 'o-1' });
  });

  it('findById retorna null cuando la orden no existe', async () => {
    const { repository } = buildRepository(async () => ({}));

    await expect(repository.findById('o-404')).resolves.toBeNull();
  });

  it('update sobre orden inexistente lanza OrderNotFound', async () => {
    const { repository } = buildRepository(async () => {
      throw conditionalCheckFailed();
    });

    await expect(
      repository.update(buildOrder({ orderId: 'o-404' })),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('un fallo del cliente se traduce a PersistenceError', async () => {
    const { repository } = buildRepository(async () => {
      const error = new Error('socket hang up');
      error.name = 'NetworkingError';
      throw error;
    });

    const error = await captureError(repository.delete('o-1'));

    expect(error).toBeInstanceOf(PersistenceError);
    expect((error as Error).message).not.toContain('socket hang up');
  });
});

// === ARCHIVO: app/src/acceptance/f2.test.ts ===
import { Server } from 'node:http';
import { AddressInfo } from 'node:net';
import express from 'express';
import { OrderService } from '../application/services/orderService';
import { OrderNotFoundError } from '../domain/errors/orderErrors';
import { Order } from '../domain/models/order';
import { OrderPage } from '../domain/models/orderPage';
import { OrderRepository } from '../domain/ports/orderRepository';
import { OrderServicePort } from '../domain/ports/orderServicePort';
import { createOrdersRouter } from '../infrastructure/http/routes/ordersRouter';

type OrdersHttpService = OrderServicePort & {
  getOrder(orderId: string): Promise<Order>;
};

class InMemoryOrderRepository implements OrderRepository {
  readonly orders = new Map<string, Order>();
  createCalls = 0;
  updateCalls = 0;
  readonly deletedOrderIds: string[] = [];

  async create(order: Order): Promise<void> {
    this.createCalls += 1;
    if (this.orders.has(order.orderId)) {
      throw new Error('La orden ya existe.');
    }
    this.orders.set(order.orderId, order);
  }

  async findById(orderId: string): Promise<Order | null> {
    return this.orders.get(orderId) ?? null;
  }

  async update(order: Order): Promise<void> {
    this.updateCalls += 1;
    if (!this.orders.has(order.orderId)) {
      throw new Error('La orden no existe.');
    }
    this.orders.set(order.orderId, order);
  }

  async delete(orderId: string): Promise<void> {
    if (!this.orders.has(orderId)) {
      throw new Error('La orden no existe.');
    }
    this.orders.delete(orderId);
    this.deletedOrderIds.push(orderId);
  }

  async list(limit: number, _cursor?: string): Promise<OrderPage> {
    return {
      items: [...this.orders.values()].slice(0, limit),
    };
  }
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'o-1',
    customerId: 'cliente-1',
    items: [{ productId: 'producto-1', quantity: 1, unitPrice: 10 }],
    status: 'pendiente',
    total: 10,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

async function withOrdersServer<T>(
  service: OrderServicePort,
  run: (baseUrl: string) => Promise<T>,
): Promise<T> {
  const app = express();
  app.use(createOrdersRouter(service));

  const server: Server = app.listen(0);
  try {
    await new Promise<void>((resolve, reject) => {
      server.once('listening', () => resolve());
      server.once('error', (error) => reject(error));
    });

    const address = server.address() as AddressInfo;
    return await run(`http://127.0.0.1:${address.port}`);
  } finally {
    if (server.listening) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  }
}

describe('OrderService', () => {
  it('createOrder calcula el total y deja la orden en PENDING', async () => {
    const repository = new InMemoryOrderRepository();
    const service = new OrderService(repository);

    const created = await service.createOrder({
      customerId: 'cliente-1',
      items: [
        { productId: 'producto-1', quantity: 2, unitPrice: 10 },
        { productId: 'producto-2', quantity: 1, unitPrice: 5.5 },
      ],
    });

    expect(typeof created.orderId).toBe('string');
    expect(created.orderId.length).toBeGreaterThan(0);
    expect(created.total).toBeCloseTo(25.5, 2);
    expect(['pendiente', 'PENDING', 'pending']).toContain(created.status);
    expect(repository.createCalls).toBe(1);
    expect(repository.orders.get(created.orderId)).toEqual(created);
  });

  it('createOrder rechaza una orden sin ítems', async () => {
    const repository = new InMemoryOrderRepository();
    const service = new OrderService(repository);

    await expect(
      service.createOrder({ customerId: 'cliente-1', items: [] }),
    ).rejects.toThrow();

    expect(repository.createCalls).toBe(0);
  });

  it('getOrder lanza OrderNotFound si el repositorio no la tiene', async () => {
    const repository = new InMemoryOrderRepository();
    const service = new OrderService(repository);

    await expect(service.getOrder('o-404')).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );
  });

  it('updateOrder rechaza modificar una orden que no está en PENDING', async () => {
    const repository = new InMemoryOrderRepository();
    repository.orders.set(
      'o-1',
      buildOrder({ orderId: 'o-1', status: 'procesada' }),
    );
    const service = new OrderService(repository);

    await expect(
      service.updateOrder('o-1', { customerId: 'cliente-2' }),
    ).rejects.toThrow();

    expect(repository.updateCalls).toBe(0);
  });

  it('deleteOrder delega el borrado en el repositorio', async () => {
    const repository = new InMemoryOrderRepository();
    repository.orders.set('o-1', buildOrder({ orderId: 'o-1' }));
    const service = new OrderService(repository);

    const result = await service.deleteOrder('o-1');

    expect(result).toBeUndefined();
    expect(repository.deletedOrderIds).toEqual(['o-1']);
    expect(repository.orders.has('o-1')).toBe(false);
  });
});

describe('createOrdersRouter', () => {
  it('POST /orders responde 201 con Location', async () => {
    const order = buildOrder({ orderId: 'o-1' });
    const createOrder = jest.fn(async () => order);
    const service: OrdersHttpService = {
      createOrder,
      updateOrder: jest.fn(async () => order),
      deleteOrder: jest.fn(async () => undefined),
      getOrder: jest.fn(async () => order),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          customerId: 'cliente-1',
          items: [{ productId: 'producto-1', quantity: 1, unitPrice: 10 }],
        }),
      });

      expect(response.status).toBe(201);
      expect(response.headers.get('location')).toBe('/orders/o-1');
      expect(await response.json()).toEqual(order);
    });

    expect(createOrder).toHaveBeenCalledTimes(1);
  });

  it('GET /orders/:id responde 200 con la orden', async () => {
    const order = buildOrder({ orderId: 'o-1' });
    const getOrder = jest.fn(async (_orderId: string) => order);
    const service: OrdersHttpService = {
      createOrder: jest.fn(async () => order),
      updateOrder: jest.fn(async () => order),
      deleteOrder: jest.fn(async () => undefined),
      getOrder,
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders/o-1`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(order);
    });

    expect(getOrder).toHaveBeenCalledWith('o-1');
  });

  it('GET /orders/:id inexistente responde 404', async () => {
    const service: OrdersHttpService = {
      createOrder: jest.fn(async () => buildOrder()),
      updateOrder: jest.fn(async () => buildOrder()),
      deleteOrder: jest.fn(async () => undefined),
      getOrder: jest.fn(async (_orderId: string): Promise<Order> => {
        throw new OrderNotFoundError('o-404');
      }),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders/o-404`);
      const body = (await response.json()) as Record<string, unknown>;

      expect(response.status).toBe(404);
      expect(body).not.toHaveProperty('stack');
    });
  });

  it('DELETE /orders/:id responde 204', async () => {
    const deleteOrder = jest.fn(async (_orderId: string): Promise<void> => {
      return undefined;
    });
    const service: OrdersHttpService = {
      createOrder: jest.fn(async () => buildOrder()),
      updateOrder: jest.fn(async () => buildOrder()),
      deleteOrder,
      getOrder: jest.fn(async () => buildOrder()),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders/o-1`, {
        method: 'DELETE',
      });

      expect(response.status).toBe(204);
      expect(await response.text()).toBe('');
    });

    expect(deleteOrder).toHaveBeenCalledWith('o-1');
  });

  it('POST /orders con cuerpo inválido responde 400', async () => {
    const createOrder = jest.fn(async () => buildOrder());
    const service: OrdersHttpService = {
      createOrder,
      updateOrder: jest.fn(async () => buildOrder()),
      deleteOrder: jest.fn(async () => undefined),
      getOrder: jest.fn(async () => buildOrder()),
    };

    await withOrdersServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{"customerId":',
      });

      expect(response.status).toBe(400);
    });

    expect(createOrder).not.toHaveBeenCalled();
  });
});

// === ARCHIVO: app/src/acceptance/f3.test.ts ===
import { Server } from 'node:http';
import { AddressInfo } from 'node:net';
import express from 'express';
import {
  OrderQueryService,
  ValidationError,
} from '../application/services/orderQueryService';
import { Order } from '../domain/models/order';
import {
  DEFAULT_PAGE_LIMIT,
  ListOrdersQuery,
  MAX_PAGE_LIMIT,
} from '../domain/models/orderInputs';
import { OrderPage } from '../domain/models/orderPage';
import { OrderQueryServicePort } from '../domain/ports/orderQueryServicePort';
import { OrderRepository } from '../domain/ports/orderRepository';
import { createOrdersQueryRouter } from '../infrastructure/http/routes/ordersQueryRouter';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'o-1',
    customerId: 'cliente-1',
    items: [{ productId: 'producto-1', quantity: 1, unitPrice: 10 }],
    status: 'pendiente',
    total: 10,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildRepository(
  listImplementation: OrderRepository['list'],
): OrderRepository {
  return {
    create: jest.fn(async (_order: Order): Promise<void> => undefined),
    findById: jest.fn(async (_orderId: string): Promise<Order | null> => null),
    update: jest.fn(async (_order: Order): Promise<void> => undefined),
    delete: jest.fn(async (_orderId: string): Promise<void> => undefined),
    list: listImplementation,
  };
}

function buildQueryService(
  listOrders: OrderQueryServicePort['listOrders'],
): OrderQueryServicePort {
  return {
    getOrder: jest.fn(async (_orderId: string): Promise<Order> => {
      throw new Error('Operación no utilizada en esta prueba.');
    }),
    listOrders,
  };
}

async function withQueryServer<T>(
  service: OrderQueryServicePort,
  run: (baseUrl: string) => Promise<T>,
): Promise<T> {
  const app = express();
  app.use(createOrdersQueryRouter(service));

  const server: Server = app.listen(0);
  try {
    await new Promise<void>((resolve, reject) => {
      server.once('listening', () => resolve());
      server.once('error', (error) => reject(error));
    });

    const address = server.address() as AddressInfo;
    return await run(`http://127.0.0.1:${address.port}`);
  } finally {
    if (server.listening) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  }
}

describe('OrderQueryService', () => {
  it('listOrders devuelve una página con nextToken', async () => {
    const orders = [
      buildOrder({ orderId: 'o-1' }),
      buildOrder({ orderId: 'o-2' }),
    ];
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: orders,
        nextToken: 'siguiente-pagina',
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    const page = await service.listOrders({ limit: 2 });

    expect(list).toHaveBeenCalledWith(2, undefined);
    expect(page.items).toEqual(orders);
    expect(page.nextToken).toBe('siguiente-pagina');
  });

  it('listOrders devuelve página vacía cuando no hay órdenes', async () => {
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    const page = await service.listOrders({});

    expect(list).toHaveBeenCalledWith(DEFAULT_PAGE_LIMIT, undefined);
    expect(page).toEqual({ items: [] });
    expect(page.nextToken).toBeUndefined();
  });

  it('listOrders rechaza un límite fuera de rango', async () => {
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    for (const limit of [0, MAX_PAGE_LIMIT + 1]) {
      await expect(service.listOrders({ limit })).rejects.toBeInstanceOf(
        ValidationError,
      );
    }

    expect(list).not.toHaveBeenCalled();
  });

  it('listOrders rechaza un cursor malformado', async () => {
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    await expect(
      service.listOrders({ cursor: 'invalido' }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(list).not.toHaveBeenCalled();
  });

  it('listOrders propaga el fallo del repositorio', async () => {
    const failure = new Error('Fallo simulado de DynamoDB.');
    failure.name = 'PersistenceError';
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => {
        throw failure;
      },
    );
    const service = new OrderQueryService(buildRepository(list));

    await expect(service.listOrders({ limit: 2 })).rejects.toBe(failure);
  });

  it('listOrders reenvía un cursor opaco válido', async () => {
    const cursor = Buffer.from(
      JSON.stringify({ orderId: 'o-2' }),
      'utf8',
    ).toString('base64url');
    const list = jest.fn(
      async (_limit: number, _cursor?: string): Promise<OrderPage> => ({
        items: [buildOrder({ orderId: 'o-3' })],
      }),
    );
    const service = new OrderQueryService(buildRepository(list));

    await service.listOrders({ limit: 2, cursor });

    expect(list).toHaveBeenCalledWith(2, cursor);
  });
});

describe('createOrdersQueryRouter', () => {
  it('GET /orders con limit responde 200 con la página', async () => {
    const page: OrderPage = {
      items: [
        buildOrder({ orderId: 'o-1' }),
        buildOrder({ orderId: 'o-2' }),
      ],
      nextToken: 'siguiente-pagina',
    };
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => page,
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders?limit=2`);
      const body = (await response.json()) as OrderPage;

      expect(response.status).toBe(200);
      expect(body).toEqual(page);
    });

    const receivedQuery = listOrders.mock.calls[0][0];
    expect(receivedQuery.limit).toBe(2);
    expect(receivedQuery.cursor).toBeUndefined();
  });

  it('GET /orders sin parámetros usa la primera página', async () => {
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => ({ items: [] }),
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ items: [] });
    });

    expect(listOrders).toHaveBeenCalledTimes(1);
    expect(listOrders.mock.calls[0][0].cursor).toBeUndefined();
  });

  it('GET /orders con limit inválido responde 400', async () => {
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => {
        throw new ValidationError(
          'El límite debe ser un entero entre 1 y 50.',
        );
      },
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders?limit=0`);
      const body = (await response.json()) as {
        error?: string;
        message?: string;
      };

      expect(response.status).toBe(400);
      expect(body.error).toBe('ValidationError');
      expect(body.message).toMatch(/límite/i);
    });
  });

  it('GET /orders con cursor inválido responde 400', async () => {
    const listOrders = jest.fn(
      async (_query: ListOrdersQuery): Promise<OrderPage> => {
        throw new ValidationError(
          'El cursor de paginación no puede decodificarse.',
        );
      },
    );
    const service = buildQueryService(listOrders);

    await withQueryServer(service, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/orders?cursor=invalido`);
      const body = (await response.json()) as {
        error?: string;
        message?: string;
      };

      expect(response.status).toBe(400);
      expect(body.error).toBe('ValidationError');
      expect(body.message).toMatch(/cursor/i);
    });
  });
});

// === ARCHIVO: app/src/domain/errors/orderErrors.ts ===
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

// === ARCHIVO: app/src/infrastructure/config/env.ts ===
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

// === ARCHIVO: app/src/infrastructure/persistence/dynamodb/dynamoDbClient.ts ===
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

// === ARCHIVO: app/src/infrastructure/http/createApp.ts ===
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

// === ARCHIVO: app/src/main.ts ===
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

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/modules/orders/dynamodb.tf ===
# La clave orderId soporta las consultas directas por identificador. Los demás
# datos de la orden se guardan como atributos del ítem, sin índices innecesarios.

resource "aws_dynamodb_table" "orders" {
  name                        = var.table_name
  billing_mode                = "PAY_PER_REQUEST"
  hash_key                    = "orderId"
  table_class                 = "STANDARD"
  stream_enabled              = false
  deletion_protection_enabled = false

  attribute {
    name = "orderId"
    type = "S"
  }

  server_side_encryption {
    enabled = true
  }

  point_in_time_recovery {
    enabled = true
  }

  timeouts {
    create = "30m"
    update = "30m"
    delete = "30m"
  }

  tags = merge(
    var.common_tags,
    {
      Name = var.table_name
    }
  )
}

// === ARCHIVO: infra/modules/orders/variables.tf ===
variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB que almacena las órdenes. Debe ser único dentro de la cuenta y la región donde se despliega el módulo."
  type        = string
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 255 caracteres y solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "common_tags" {
  description = "Etiquetas comunes aplicadas a la tabla para identificar el entorno, el propietario, el centro de costos y otras dimensiones de gobierno."
  type        = map(string)
  default     = {}
  nullable    = false

  validation {
    condition = (
      length(var.common_tags) <= 50 &&
      alltrue([
        for key, value in var.common_tags :
        length(trimspace(key)) > 0 &&
        length(key) <= 128 &&
        length(value) <= 256 &&
        !startswith(lower(key), "aws:")
      ])
    )
    error_message = "common_tags admite hasta 50 etiquetas; las claves no pueden estar vacías, superar 128 caracteres ni usar el prefijo reservado aws:, y los valores no pueden superar 256 caracteres."
  }
}

// === ARCHIVO: infra/modules/orders/outputs.tf ===
output "table_name" {
  description = "Nombre físico de la tabla de órdenes. El módulo raíz lo publica para configurar ORDERS_TABLE_NAME en la aplicación sin acoplarla al nombre definido para cada entorno."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN de la tabla de órdenes. Se utiliza para construir políticas IAM de mínimo privilegio sobre las acciones DynamoDB que necesita el adaptador de persistencia."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador devuelto por DynamoDB para la tabla. Resulta útil en verificaciones posteriores al despliegue y en integraciones que referencian el recurso por su identificador."
  value       = aws_dynamodb_table.orders.id
}

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
# Valores del entorno de desarrollo para el módulo raíz de órdenes.
# Este archivo no contiene credenciales, tokens, identificadores de cuenta ni secretos.

# Región objetivo del despliegue. Debe permanecer alineada con la región configurada
# en providers.tf mientras el provider del scaffold tenga una región fija.
aws_region = "us-east-1"

# Nombre físico de la tabla DynamoDB. Cumple la expresión de validación declarada
# en variables.tf y permite distinguir claramente este recurso de otros entornos.
orders_table_name = "orders-dev"

# Etiquetas aplicadas a los recursos que admiten tagging. Todas las claves y valores
# son cadenas y evitan el prefijo reservado aws:.
tags = {
  Application       = "orders"
  Environment       = "dev"
  ManagedBy         = "terraform"
  Owner             = "platform-engineering"
  CostCenter        = "orders-dev"
  DataClassification = "internal"
}

# Para generar un plan de desarrollo desde la raíz del proyecto:
# terraform plan -var-file=environments/dev/terraform.tfvars
#
# Las credenciales se resuelven fuera de Terraform mediante la cadena estándar del
# proveedor AWS: variables de entorno, perfil compartido o rol de la identidad de
# ejecución. No se agregan access keys ni session tokens a este archivo.

// === ARCHIVO: infra/README.md ===
# Infraestructura de órdenes en DynamoDB

Este directorio contiene la definición Terraform de la persistencia del sistema de órdenes. El módulo raíz actúa como una capa delgada de composición: recibe la configuración del entorno, invoca el módulo reutilizable ubicado en `modules/orders` y publica las salidas necesarias para conectar la aplicación sin duplicar nombres de recursos.

## Recursos y convenciones

El módulo de órdenes administra una tabla `aws_dynamodb_table.orders` con las siguientes decisiones:

- La clave de partición es `orderId`, declarada como único atributo de la definición de clave de la tabla.
- El modo de facturación es `PAY_PER_REQUEST`, adecuado para desarrollo porque evita aprovisionar capacidad anticipadamente.
- El cifrado del lado del servidor y la recuperación a un punto en el tiempo están habilitados.
- Los estados, fechas y demás datos de una orden se almacenan como atributos del ítem; DynamoDB no exige declararlos como columnas.
- No se crean índices secundarios globales sin un patrón de acceso que los justifique.
- Los nombres y las etiquetas se reciben por variables. No se incluyen credenciales, claves de acceso ni secretos.

El módulo expone el nombre, el ARN y el identificador de la tabla. La salida del nombre es la que debe utilizarse para configurar `ORDERS_TABLE_NAME` en el proceso de la API. De esta forma, la aplicación no necesita conocer si el recurso se llama `orders-dev`, `orders-test` u otro nombre definido por el entorno.

## Entradas del entorno

El archivo `environments/dev/terraform.tfvars` define tres entradas:

- `aws_region`: región objetivo del entorno. Su valor de desarrollo es `us-east-1`, coherente con el provider fijado actualmente en `providers.tf`. Si se cambia esta entrada para otro despliegue, también debe revisarse la configuración del provider.
- `orders_table_name`: nombre físico de la tabla. En desarrollo se utiliza `orders-dev`.
- `tags`: mapa de etiquetas para gobierno y clasificación. Las claves no pueden estar vacías ni usar el prefijo reservado `aws:`.

Las credenciales se resuelven mediante la cadena estándar del proveedor AWS, por ejemplo con un perfil compartido, un rol de ejecución o credenciales temporales del entorno. Nunca deben copiarse en archivos `.tf`, `.tfvars`, documentación o variables con valores secretos versionados.

## Validación local

Se requiere Terraform `>= 1.9.0, < 2.0.0`. Desde la raíz del proyecto ejecute:

```bash
terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -var-file=environments/dev/terraform.tfvars
```

`terraform validate` comprueba la consistencia de la configuración sin necesidad de aplicar cambios. El plan permite revisar el nombre definitivo de la tabla, sus etiquetas y las salidas antes de crear recursos. Después de un despliegue autorizado, use `terraform output` para consultar las salidas disponibles y trasladar el nombre de la tabla a la configuración de la aplicación como `ORDERS_TABLE_NAME`.

## Relación con la API de órdenes

La infraestructura no implementa los endpoints REST ni las reglas de transición entre `pendiente`, `procesada` y `cancelada`; esas responsabilidades pertenecen a la aplicación. Este módulo garantiza que exista una tabla con una clave estable para operaciones de creación, lectura por identificador, actualización y eliminación. La aplicación debe tratar la ausencia de un ítem como orden no encontrada y validar los estados permitidos antes de escribir, evitando que la naturaleza schemaless de DynamoDB se convierta en una omisión de las reglas del dominio.

// === ARCHIVO: infra/variables.tf ===
variable "aws_region" {
  description = "Región AWS objetivo del entorno. El valor de desarrollo debe mantenerse alineado con la configuración del provider mientras este tenga una región fija."
  type        = string
  default     = "us-east-1"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z0-9]+)+-[0-9]+$", var.aws_region))
    error_message = "aws_region debe tener el formato de una región AWS válida, por ejemplo us-east-1 o eu-west-1."
  }
}

variable "orders_table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes. Se parametriza para separar entornos y evitar que la aplicación dependa de un nombre fijo."
  type        = string
  default     = "orders-dev"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.orders_table_name))
    error_message = "orders_table_name debe tener entre 3 y 255 caracteres y solo puede contener letras, números, guiones, guiones bajos y puntos."
  }
}

variable "tags" {
  description = "Etiquetas comunes que el módulo raíz entrega al módulo de órdenes para identificar aplicación, entorno, propietario y clasificación de los recursos."
  type        = map(string)
  nullable    = false

  default = {
    Application = "orders"
    Environment = "dev"
    ManagedBy   = "terraform"
  }

  validation {
    condition = (
      length(var.tags) <= 50 &&
      alltrue([
        for key, value in var.tags :
        length(trimspace(key)) > 0 &&
        length(key) <= 128 &&
        length(value) <= 256 &&
        !startswith(lower(key), "aws:")
      ])
    )
    error_message = "tags admite hasta 50 entradas; las claves no pueden estar vacías, superar 128 caracteres ni usar el prefijo reservado aws:, y los valores no pueden superar 256 caracteres."
  }
}

// === ARCHIVO: infra/modules/orders/iam.tf ===
# Política IAM de mínimo privilegio para el adaptador de persistencia de órdenes.
#
# Este archivo es exclusivamente documental: no crea usuarios, roles, políticas,
# asociaciones ni llaves de acceso. La identidad de ejecución de la aplicación
# debe administrarse fuera de este módulo y recibir únicamente los permisos
# descritos aquí mediante el mecanismo de despliegue de la organización.
#
# La política concede solo las cinco acciones DynamoDB requeridas por el CRUD:
#
# - dynamodb:GetItem: consulta una orden por su clave orderId.
# - dynamodb:PutItem: crea una orden o reemplaza el ítem cuando el caso de uso
#   lo requiera.
# - dynamodb:UpdateItem: modifica estado y fecha de última actualización.
# - dynamodb:DeleteItem: elimina una orden existente.
# - dynamodb:Scan: permite el listado cuando el patrón de acceso lo necesita;
#   debe utilizarse con paginación y filtros para evitar lecturas innecesarias.
#
# El recurso se limita al ARN de la tabla de órdenes. No se concede acceso a
# otras tablas, índices, streams, copias de seguridad ni recursos de la cuenta.
#
# Documento JSON equivalente, usando como ejemplo una tabla denominada orders:
#
# {
#   "Version": "2012-10-17",
#   "Statement": [
#     {
#       "Sid": "OrdersTableCrudAccess",
#       "Effect": "Allow",
#       "Action": [
#         "dynamodb:GetItem",
#         "dynamodb:PutItem",
#         "dynamodb:UpdateItem",
#         "dynamodb:DeleteItem",
#         "dynamodb:Scan"
#       ],
#       "Resource": "arn:aws:dynamodb:us-east-1:123456789012:table/orders"
#     }
#   ]
# }
#
# El ARN del ejemplo es solo ilustrativo. Al materializar la política en la
# configuración de seguridad correspondiente, el valor de Resource debe
# obtenerse de module.orders.table_arn o de aws_dynamodb_table.orders.arn.
# Así se conservan el nombre, la cuenta, la partición y la región reales del
# despliegue sin fijarlos en el código.
#
# Si se expresa con la función jsonencode de Terraform, la estructura sería:
#
# policy = jsonencode({
#   Version = "2012-10-17"
#   Statement = [
#     {
#       Sid    = "OrdersTableCrudAccess"
#       Effect = "Allow"
#       Action = [
#         "dynamodb:GetItem",
#         "dynamodb:PutItem",
#         "dynamodb:UpdateItem",
#         "dynamodb:DeleteItem",
#         "dynamodb:Scan"
#       ]
#       Resource = module.orders.table_arn
#     }
#   ]
# })
#
# No sustituir Resource por "*" ni las acciones por "dynamodb:*". Tampoco se
# requieren permisos administrativos como CreateTable, DeleteTable o
# UpdateTable para ejecutar el CRUD. La aplicación debe autenticarse mediante
# el rol o la identidad de workload asignada por la plataforma; este módulo no
# genera access keys, secret keys, contraseñas ni credenciales de larga duración.

// === ARCHIVO: infra/main.tf ===
// main.tf
//
// Composición del módulo raíz para el entorno de órdenes. Este archivo no
// declara recursos de AWS: su responsabilidad es fijar los parámetros del
// entorno y delegar el aprovisionamiento de la tabla en el módulo reutilizable
// modules/orders. De esta forma, el mismo módulo puede desplegarse en otra
// cuenta o región cambiando únicamente variables, sin duplicar la definición
// física de la tabla ni acoplar la aplicación al nombre de cada entorno.

data "aws_region" "current" {
  // Región efectiva del proveedor; se expone como salida y permite detectar
  // diferencias frente a la región declarada por el entorno.
}

data "aws_caller_identity" "current" {
  // Cuenta donde se materializa la tabla; se etiqueta para facilitar la
  // trazabilidad de costos y las revisiones de seguridad posteriores.
}

locals {
  # El nombre llega desde la variable del entorno para que dev, qa y prod
  # puedan convivir en la misma cuenta sin colisiones.
  orders_table_name = var.orders_table_name

  # Etiquetas base de gobierno. Las etiquetas recibidas por variable se
  # combinan al final para que el entorno agregue las suyas sin perder la
  # trazabilidad mínima que exige el módulo.
  base_tags = {
    Application = "orders"
    ManagedBy   = "terraform"
    Region      = var.aws_region
    AccountId   = data.aws_caller_identity.current.account_id
  }

  orders_common_tags = merge(local.base_tags, var.tags)
}

module "orders" {
  source = "./modules/orders"

  table_name  = local.orders_table_name
  common_tags = local.orders_common_tags
}

check "orders_region_consistency" {
  assert {
    condition     = data.aws_region.current.name == var.aws_region
    error_message = "La región efectiva del proveedor no coincide con var.aws_region. Revisa providers.tf o la variable del entorno antes de aplicar, para no etiquetar la tabla con una región distinta a la real."
  }
}

// === ARCHIVO: infra/outputs.tf ===
// outputs.tf
//
// Salidas del entorno de órdenes. El pipeline las consume para publicar la
// configuración de la aplicación (ORDERS_TABLE_NAME) y para construir la
// política IAM de mínimo privilegio que necesita el adaptador DynamoDB.

output "orders_table_name" {
  description = "Nombre físico de la tabla de órdenes creada por el módulo; se inyecta como ORDERS_TABLE_NAME en la API sin hardcodear el nombre del entorno."
  value       = module.orders.table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes; delimita el recurso sobre el que se otorgan las acciones DynamoDB que requiere el adaptador de persistencia."
  value       = module.orders.table_arn
}

output "orders_table_id" {
  description = "Identificador de la tabla devuelto por DynamoDB; sirve para verificar el aprovisionamiento en el pipeline después de aplicar el plan."
  value       = module.orders.table_id
}

output "orders_aws_region" {
  description = "Región donde quedó aprovisionada la tabla; se publica como AWS_REGION para que la aplicación apunte al mismo endpoint que la infraestructura."
  value       = data.aws_region.current.name
}

output "orders_app_environment" {
  description = "Mapa con las variables de entorno mínimas que la API necesita para resolver la tabla y la región sin acoplarse al nombre ni a la ubicación del entorno."
  value = {
    ORDERS_TABLE_NAME = module.orders.table_name
    AWS_REGION        = data.aws_region.current.name
  }
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "app-items" "id"

```
