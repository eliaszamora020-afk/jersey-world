"use client";

import { useSendOrder } from "./useSendOrder";

/** Botón principal de compra: el pedido sale directo al WhatsApp de la tienda. */
export function SendOrderButton({ onSent, className = "" }: { onSent?: () => void; className?: string }) {
  const send = useSendOrder(onSent);
  return (
    <button
      type="button"
      onClick={send}
      className={`flex h-14 w-full items-center justify-center gap-2.5 bg-whatsapp font-display text-lg font-black uppercase tracking-wider text-ink transition-opacity hover:opacity-90 ${className}`}
    >
      <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
      </svg>
      Enviar pedido por WhatsApp
    </button>
  );
}

/** Texto bajo el botón: qué pasa después. */
export const SEND_ORDER_NOTE = "Se abre WhatsApp con tu pedido listo. Ahí confirmamos tu pedido y coordinamos el pago.";
