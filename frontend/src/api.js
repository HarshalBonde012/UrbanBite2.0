export const API_BASE = 'http://localhost:8081';

export const getToken = () => sessionStorage.getItem('urbanbiteToken') || '';

export const getUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem('urbanbiteUser') || 'null');
  } catch {
    return null;
  }
};
export const getCart = () => {
  try { return JSON.parse(localStorage.getItem('urbanbiteCart') || '[]'); }
  catch { return []; }
};
export function saveCart(cart) {
  localStorage.setItem('urbanbiteCart', JSON.stringify(cart));
  window.dispatchEvent(new Event('urbanbite-cart-updated'));
}
