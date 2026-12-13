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