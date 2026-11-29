import type { Size } from "./products";

// TODO(tienda): medidas PROVISIONALES de una camisa de fútbol estándar.
// Reemplazar por las medidas reales de las camisas de la tienda.
export const SIZE_GUIDE: { size: Size; chest: number; length: number; fits: string }[] = [
  { size: "S", chest: 49, length: 69, fits: "Pecho 86–92 cm" },
  { size: "M", chest: 52, length: 71, fits: "Pecho 92–98 cm" },
  { size: "L", chest: 55, length: 73, fits: "Pecho 98–104 cm" },
  { size: "XL", chest: 58, length: 75, fits: "Pecho 104–110 cm" },
  { size: "2XL", chest: 61, length: 77, fits: "Pecho 110–116 cm" },
  { size: "4XL", chest: 67, length: 81, fits: "Pecho 122–128 cm" },
];
