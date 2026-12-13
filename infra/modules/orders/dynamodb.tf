# La clave orderId soporta las consultas directas por identificador. Los demás
# datos de la orden se guardan como atributos del ítem, sin índices innecesarios.

resource "aws_dynamodb_table" "orders" {
  name                        = var.table_name
  billing_mode                = "PAY_PER_REQUEST"
  hash_key                    = "orderId"
  table_class                 = "STANDARD"
  stream_enabled              = false
  deletion_protection_enabled = false

  attribute {
    name = "orderId"
    type = "S"
  }

  server_side_encryption {
    enabled = true
  }

  point_in_time_recovery {
    enabled = true
  }

  timeouts {
    create = "30m"
    update = "30m"
    delete = "30m"
  }

  tags = merge(
    var.common_tags,
    {
      Name = var.table_name
    }
  )
}