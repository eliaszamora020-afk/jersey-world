import type { Department } from "@/data/honduras";

// TODO(tienda): costos PROVISIONALES. Confirmar tarifas reales de envío.
export const SHIPPING = {
  /** Departamentos de Tegucigalpa y San Pedro Sula: tarifa menor y contra entrega. */
  metro: ["Francisco Morazán", "Cortés"] as Department[],
  metroCost: 100,
  nationalCost: 150,
  freeFrom: 2500,
};

export const isMetro = (department: Department | "") =>
  department !== "" && SHIPPING.metro.includes(department);

/** Costo de envío; sin departamento se estima con la tarifa nacional. */
export function shippingCost(subtotal: number, department: Department | "" = "") {
  if (subtotal === 0 || subtotal >= SHIPPING.freeFrom) return 0;
  return isMetro(department) ? SHIPPING.metroCost : SHIPPING.nationalCost;
}
