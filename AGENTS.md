# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de CRUD de órdenes en DynamoDB**.

| | |
|---|---|
| Tema | CRUD de ordenes sobre DynamoDB |
| Nivel | advanced-l2 |
| Chapter | Backend |
| Especialidad | Node |
| Stack | TypeScript / Express 4 |
| Patron arquitectonico | arquitectura hexagonal por puertos y adaptadores, con dominio y casos de uso independientes de Express y del SDK de DynamoDB |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`
- `Express como framework (vinculante: no mezcles otro framework del mismo ecosistema)`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @types/supertest 7.2.1
- express 4.22.3
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de la tabla DynamoDB**: Tabla DynamoDB declarada en Terraform y adaptador de persistencia de órdenes implementado y cubierto por su prueba de aceptación.
- **Fase 2 — Implementación de la API REST para operaciones CRUD**: API REST implementada con endpoints para operaciones CRUD sobre la tabla DynamoDB.
- **Fase 3 — Optimización y pruebas de la API REST**: Endpoint de listado paginado de órdenes con límite y cursor, respaldado por un servicio de consulta probado, más la suite de aceptación completa de las fases f1 a f3.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `app/src/infrastructure/persistence/dynamodb/dynamoOrderRepository.ts` — La pieza p2 (Adaptador de persistencia DynamoDB con condiciones de existencia y traducción de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/services/orderService.ts` — La pieza p3 (Reglas de negocio de órdenes: validación, cálculo de total y ciclo de vida, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/services/orderQueryService.ts` — La pieza p5 (Optimización de consultas con paginación acotada y cursor opaco, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de la tabla DynamoDB | Modelado de una tabla DynamoDB como infraestructura como código | — | La definición de aws_dynamodb_table.orders pasa terraform validate y un plan con proveedor simulado muestra hash_key orderId y billing_mode PAY_PER_REQUEST.; La prueba de aceptación de DynamoOrderRepository pasa con un doble del cliente e incluye los casos de orden inexistente y fallo condicional.; Un fallo del cliente de persistencia se traduce a un error de dominio y no se filtra como excepción cruda del SDK. | — | — |
| f1 — Configuración inicial y creación de la tabla DynamoDB | Adaptador de persistencia DynamoDB con condiciones de existencia y traducción de errores del SDK | `app/src/infrastructure/persistence/dynamodb/dynamoOrderRepository.ts:DynamoOrderRepository` | La definición de aws_dynamodb_table.orders pasa terraform validate y un plan con proveedor simulado muestra hash_key orderId y billing_mode PAY_PER_REQUEST.; La prueba de aceptación de DynamoOrderRepository pasa con un doble del cliente e incluye los casos de orden inexistente y fallo condicional.; Un fallo del cliente de persistencia se traduce a un error de dominio y no se filtra como excepción cruda del SDK. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | Reglas de negocio de órdenes: validación, cálculo de total y ciclo de vida | `app/src/application/services/orderService.ts:OrderService` | POST /orders con datos válidos responde 201 con la orden creada y su Location.; GET /orders/:id responde 200 con la orden o 404 cuando no existe.; PUT /orders/:id actualiza solo órdenes en estado PENDING y rechaza transiciones inválidas.; DELETE /orders/:id responde 204 y un cuerpo JSON inválido responde 400.; Las reglas de OrderService se prueban con un doble del puerto OrderRepository. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | Diseño de endpoints REST con Express y mapeo de resultados y errores a HTTP | — | POST /orders con datos válidos responde 201 con la orden creada y su Location.; GET /orders/:id responde 200 con la orden o 404 cuando no existe.; PUT /orders/:id actualiza solo órdenes en estado PENDING y rechaza transiciones inválidas.; DELETE /orders/:id responde 204 y un cuerpo JSON inválido responde 400.; Las reglas de OrderService se prueban con un doble del puerto OrderRepository. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Optimización y pruebas de la API REST | Optimización de consultas con paginación acotada y cursor opaco | `app/src/application/services/orderQueryService.ts:OrderQueryService` | GET /orders devuelve una página con nextToken y nunca la colección completa.; Un limit fuera de rango o un cursor malformado responden 400 sin invocar a DynamoDB.; Una página vacía responde 200 con lista vacía y nextToken nulo.; La suite de aceptación de f1, f2 y f3 pasa completa, incluidos los casos de error. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Optimización y pruebas de la API REST | Exposición HTTP de consultas paginadas con validación de query params | — | GET /orders devuelve una página con nextToken y nunca la colección completa.; Un limit fuera de rango o un cursor malformado responden 400 sin invocar a DynamoDB.; Una página vacía responde 200 con lista vacía y nextToken nulo.; La suite de aceptación de f1, f2 y f3 pasa completa, incluidos los casos de error. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

No se detectaron huecos: estan los archivos declarados, el boilerplate del stack y ninguna referencia quedo colgando. Igual corre el comando de verificacion — que los archivos existan no garantiza que compilen.

### Presentes (35)

- `app/package.json`
- `app/tsconfig.json`
- `app/src/domain/models/order.ts`
- `app/src/domain/models/orderInputs.ts`
- `app/src/domain/models/orderPage.ts`
- `app/src/domain/ports/orderRepository.ts`
- `app/src/domain/ports/orderServicePort.ts`
- `app/src/domain/ports/orderQueryServicePort.ts`
- `app/src/infrastructure/persistence/dynamodb/dynamoOrderRepository.ts`
- `app/src/application/services/orderService.ts`
- `app/src/infrastructure/http/routes/ordersRouter.ts`
- `app/src/application/services/orderQueryService.ts`
- `app/src/infrastructure/http/routes/ordersQueryRouter.ts`
- `app/src/acceptance/f1.test.ts`
- `app/src/acceptance/f2.test.ts`
- `app/src/acceptance/f3.test.ts`
- `app/src/domain/errors/orderErrors.ts`
- `app/src/infrastructure/config/env.ts`
- `app/src/infrastructure/persistence/dynamodb/dynamoDbClient.ts`
- `app/src/infrastructure/http/createApp.ts`
- `app/src/main.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/modules/orders/dynamodb.tf`
- `infra/modules/orders/variables.tf`
- `infra/modules/orders/outputs.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/README.md`
- `infra/variables.tf`
- `infra/modules/orders/iam.tf`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `app` (presente)
- `app/src` (presente)
- `app/src/domain/models` (presente)
- `app/src/domain/ports` (presente)
- `app/src/domain/errors` (presente)
- `app/src/application/services` (presente)
- `app/src/infrastructure/config` (presente)
- `app/src/infrastructure/persistence/dynamodb` (presente)
- `app/src/infrastructure/http` (presente)
- `app/src/infrastructure/http/routes` (presente)
- `infra` (presente)
- `infra/.` (ausente)
- `infra/modules/orders` (presente)

## Verificacion

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **arquitectura hexagonal por puertos y adaptadores, con dominio y casos de uso independientes de Express y del SDK de DynamoDB**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e matriz-5)
- Mision: Persistir y consultar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
