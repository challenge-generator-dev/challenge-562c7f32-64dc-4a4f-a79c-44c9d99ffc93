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