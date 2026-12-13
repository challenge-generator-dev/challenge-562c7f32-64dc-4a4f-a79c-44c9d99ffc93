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