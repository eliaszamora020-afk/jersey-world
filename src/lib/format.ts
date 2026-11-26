const lempiras = new Intl.NumberFormat("es-HN", {
  style: "currency",
  currency: "HNL",
  maximumFractionDigits: 0,
});

/** 1250 → "L 1,250" */
export function formatPrice(value: number) {
  return lempiras.format(value);
}
