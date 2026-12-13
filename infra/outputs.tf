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