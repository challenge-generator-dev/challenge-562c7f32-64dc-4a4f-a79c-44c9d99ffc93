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