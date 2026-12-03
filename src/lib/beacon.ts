/**
 * Manda datos al servidor sin esperar respuesta y aunque la página se vaya (p. ej. a WhatsApp).
 * Si falla, la compra sigue igual: medir nunca debe trabar una venta.
 */
export function beacon(url: string, data: unknown) {
  try {
    const body = new Blob([JSON.stringify(data)], { type: "application/json" });
    if (!navigator.sendBeacon?.(url, body)) void fetch(url, { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {
    // Sin conexión o navegador antiguo: no se registra y ya
  }
}
