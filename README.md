# Implementación de CRUD de órdenes en DynamoDB

El sistema de gestión de órdenes requiere la implementación de operaciones CRUD sobre una tabla DynamoDB. Las órdenes son creadas por clientes, actualizadas por administradores y consultadas por ambos. La API REST expondrá estos métodos. Cada orden tiene un ID único, un estado (pendiente, procesada, cancelada), una fecha de creación y una fecha de última modificación. El sistema debe manejar errores como órdenes no encontradas y validar que el estado de la orden sea uno de los permitidos.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | CRUD de ordenes sobre DynamoDB |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de la tabla DynamoDB

**Objetivo:** Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las órdenes.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- La tabla se declara como código en el componente de infraestructura; no se crea manualmente en la consola.
- La fase no termina en infraestructura de soporte: el adaptador DynamoOrderRepository del componente de práctica queda implementado con create, findById, update, delete y queryPage.
- Las pruebas del adaptador usan un doble del cliente DynamoDB, sin credenciales reales ni red.

**Entregable:** Tabla DynamoDB declarada en Terraform y adaptador de persistencia de órdenes implementado y cubierto por su prueba de aceptación.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Terraform para gestionar la infraestructura como código.
- Revisa la documentación de DynamoDB para entender los tipos de datos y atributos necesarios.

</details>

### Fase 2: Implementación de la API REST para operaciones CRUD

**Objetivo:** Implementar los endpoints de la API REST para crear, leer, actualizar y eliminar órdenes.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Implementa los endpoints POST /orders para crear una nueva orden, GET /orders/:id para obtener una orden por su ID, PUT /orders/:id para actualizar una orden y DELETE /orders/:id para eliminar una orden.
- Asegúrate de manejar los errores como órdenes no encontradas y validar el estado de la orden.
- Prueba cada endpoint para verificar que funciona correctamente.

**Entregable:** API REST implementada con endpoints para operaciones CRUD sobre la tabla DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Express para crear los endpoints de la API REST.
- Maneja los errores y validaciones utilizando middlewares en Express.

</details>

### Fase 3: Optimización y pruebas de la API REST

**Objetivo:** Optimizar el rendimiento de la API REST y realizar pruebas exhaustivas.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- La optimización se entrega como código: consulta paginada con límite acotado y cursor opaco; queda prohibido escanear y devolver la tabla completa.
- No se entrega documentación en lugar de código: el entregable verificable es la prueba de aceptación de las piezas.
- El servicio de consulta se aísla con un doble del puerto OrderRepository y el router con un doble de OrderQueryServicePort.
- La fase cierra ejecutando la suite de aceptación completa de la API, incluidos los casos de error y borde.

**Entregable:** Endpoint de listado paginado de órdenes con límite y cursor, respaldado por un servicio de consulta probado, más la suite de aceptación completa de las fases f1 a f3.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza índices en DynamoDB para mejorar el rendimiento de las consultas.
- Realiza pruebas unitarias y de integración utilizando frameworks de testing como Mocha o Jest.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es una operación CRUD y cómo se implementa en una API REST?
- **paraQueSirve**: ¿Para qué sirve una tabla DynamoDB en este sistema de gestión de órdenes?
- **comoSeUsa**: ¿Cómo se usan los endpoints de la API REST para crear, leer, actualizar y eliminar órdenes?
- **erroresComunes**: ¿Cuáles son los errores comunes que pueden ocurrir al implementar una API REST para operaciones CRUD sobre DynamoDB y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica la optimización del rendimiento de la API REST y cómo se toman?

## Criterios de Evaluacion

- Configuración inicial y creación de la tabla DynamoDB.
- Implementación de la API REST para operaciones CRUD.
- Optimización y pruebas de la API REST.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

El proyecto esta listo para trabajar cuando este comando corre sin errores:

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders init -backend=false && terraform validate && terraform -chdir=modules/orders validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
