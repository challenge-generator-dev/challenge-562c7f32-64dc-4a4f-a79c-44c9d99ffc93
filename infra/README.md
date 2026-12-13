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