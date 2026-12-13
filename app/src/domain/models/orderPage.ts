import { Order } from './order';

/**
 * Página de resultados del listado de órdenes.
 *
 * `nextToken` es un cursor opaco (base64url) que el cliente reenvía como
 * query param `cursor` para obtener la siguiente página. Su ausencia indica
 * que no hay más resultados.
 */
export interface OrderPage {
  items: Order[];
  nextToken?: string;
}

/**
 * Construye una página garantizando el contrato: `items` siempre es un
 * arreglo y `nextToken` solo aparece cuando existe una continuación real.
 */
export function buildOrderPage(
  items: readonly Order[],
  nextToken?: string,
): OrderPage {
  const page: OrderPage = { items: [...items] };
  if (nextToken !== undefined && nextToken !== '') {
    page.nextToken = nextToken;
  }
  return page;
}

/** Página vacía reutilizable para respuestas sin resultados. */
export function emptyOrderPage(): OrderPage {
  return { items: [] };
}

/** Indica si la página ofrece una continuación navegable. */
export function hasNextPage(page: OrderPage): boolean {
  return page.nextToken !== undefined && page.nextToken !== '';
}