import { whatsappLink } from "./whatsapp";
import { type Order, orderMessage } from "./order";

// Cada método de pago es una pieza con la misma forma. Hoy todo se cierra por WhatsApp;
// para conectar una pasarela se agrega un método cuyo `complete` devuelva su URL de pago.

export type PaymentMethodId = "whatsapp" | "transferencia" | "tarjeta";

export type PaymentMethod = {
  id: PaymentMethodId;
  label: string;
  description: string;
  /** null si se puede usar; si no, el motivo que ve el cliente. */
  unavailableReason: string | null;
  /** Qué pasa al confirmar el pedido. */
  complete: (order: Order) => { redirectUrl: string };
};

const viaWhatsApp = (paymentLine: string) => (order: Order) => ({
  redirectUrl: whatsappLink(orderMessage(order, paymentLine), false),
});

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "whatsapp",
    label: "Coordinar por WhatsApp",
    description: "Te escribimos para confirmar el pago y la entrega.",
    unavailableReason: null,
    complete: viaWhatsApp("A coordinar por WhatsApp"),
  },
  {
    id: "transferencia",
    label: "Transferencia o depósito",
    description: "Te mostramos la cuenta. Envías el comprobante por WhatsApp y despachamos.",
    unavailableReason: null,
    complete: viaWhatsApp("Transferencia / depósito (envío el comprobante por aquí)"),
  },
  {
    id: "tarjeta",
    label: "Tarjeta de crédito o débito",
    description: "Pago en línea seguro.",
    unavailableReason: "Próximamente.",
    complete: () => {
      throw new Error("Pago con tarjeta aún no conectado");
    },
  },
];

export const getPaymentMethod = (id: PaymentMethodId) => PAYMENT_METHODS.find((m) => m.id === id)!;
