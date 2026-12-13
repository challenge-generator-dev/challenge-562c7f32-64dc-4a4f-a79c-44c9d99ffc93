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