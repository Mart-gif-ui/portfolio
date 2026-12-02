import {sanitizeCart, total} from '../forma/domain.js';

// These functions only prepare a demonstration result. No contacts or orders
// are written to storage; no network client is involved.
export function leadPreview() {
  return 'Так выглядит подтверждение заявки. Это демонстрация: данные не отправлялись и не сохранялись.';
}

export function orderPreview(cart, products) {
  const items = sanitizeCart(cart, products);
  if (!items.length) throw new Error('Сначала добавьте предметы в подборку.');
  return {total: total(items, products), quantity: items.reduce((sum, item) => sum + item.quantity, 0)};
}
