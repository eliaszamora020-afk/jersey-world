// Personalización: nombre y número en la espalda.

/** Personalización inmediata (camisa en stock): L200 por camisa, según el brief de dic 2026. */
export const CUSTOM_PRICE = 200;
export const NAME_MAX = 12;

export type Customization = { name: string; number: string };

/** Mayúsculas, solo letras (con tildes y Ñ), espacio, punto, apóstrofo y guion. */
export function cleanName(raw: string) {
  return raw
    .toLocaleUpperCase("es-HN")
    .replace(/[^A-ZÁÉÍÓÚÜÑ .'-]/g, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, NAME_MAX);
}

/** 0 a 99, sin ceros a la izquierda salvo el "0" solo. */
export function cleanNumber(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 2);
  return digits.length === 2 && digits.startsWith("0") ? digits.slice(1) : digits;
}

export const isComplete = (c: Customization) => c.name.trim() !== "" || c.number !== "";

/** "PÉREZ 10", "PÉREZ" o "10". */
export const customLabel = (c: Customization) => [c.name.trim(), c.number].filter(Boolean).join(" ");

export const sameCustom = (a?: Customization, b?: Customization) =>
  (a?.name ?? "") === (b?.name ?? "") && (a?.number ?? "") === (b?.number ?? "");
