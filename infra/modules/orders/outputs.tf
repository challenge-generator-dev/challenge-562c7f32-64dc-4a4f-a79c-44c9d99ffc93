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