// Datos de la tienda en un solo lugar. Cambia aquí el nombre, WhatsApp y email.
export const store = {
  name: "Jersey World",
  tagline: "Camisas de fútbol en Honduras",
  // Número en formato internacional sin "+" ni espacios (504 = Honduras).
  // TODO(tienda): reemplazar por el número real.
  whatsapp: "50400000000",
  email: "hola@jerseyworld.hn",
  url: "https://jerseyworld.hn",
  currency: "HNL",
} as const;
