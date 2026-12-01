// Medidas y encuadre del vestidor (en unidades de escena ≈ metros). Las usan la escena 3D
// y la versión en HTML del riel, para que las dos coincidan cuadro por cuadro al cambiar.

export const SHIRT_H = 1.9;
/** Altura del riel: punta del gancho de cada camisa. */
export const RAIL_Y = 0.95;
export const FOV = 30;

/** Riel acordeón: la activa de frente, las demás giradas de lado y apretadas. */
export const SIDE = (72 * Math.PI) / 180;
export const GAP = 0.46; // espacio de cada camisa de lado
export const MARGIN = 0.16; // aire a cada lado de la activa

// En vertical, píxeles que ocupan el título (arriba) y la ficha (abajo).
const PORTRAIT_TOP_PX = 235;
const PORTRAIT_BOTTOM_PX = 230;

/**
 * Encuadre de la cámara para un tamaño de pantalla: alto visible en unidades, altura de la
 * cámara y distancia. En desktop entra el riel completo; en celular, una camisa al centro
 * entre el título y la ficha.
 */
export function cameraFrame(width: number, height: number) {
  const aspect = width / height;
  let visibleH = Math.max(4.4, 2.5 / aspect);
  let y = 0.4;
  if (aspect < 0.8) {
    const free = Math.max(160, height - PORTRAIT_TOP_PX - PORTRAIT_BOTTOM_PX);
    visibleH = Math.max(4.4, 2.2 / aspect, (SHIRT_H / (free / height)) * 1.05);
    // Centra la camisa (que va de RAIL_Y - SHIRT_H a RAIL_Y) en el hueco libre
    const freeCenterPx = PORTRAIT_TOP_PX + free / 2;
    y = RAIL_Y - SHIRT_H / 2 + (freeCenterPx - height / 2) * (visibleH / height);
  }
  const z = visibleH / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
  return { visibleH, visibleW: visibleH * aspect, y, z };
}

/**
 * Posición (x) y giro (rot, en radianes) de reposo de cada camisa según la activa.
 * El riel queda centrado; en desktop se corre a la derecha para no quedar bajo el nombre y
 * precio (a la izquierda); si no cabe (celular), se centra en la activa.
 */
export function railLayout(widths: number[], active: number, visibleW: number) {
  const slot = (i: number) => (i === active ? widths[i] + 2 * MARGIN : GAP);
  const total = widths.reduce((sum, _, i) => sum + slot(i), 0);
  let edge = -total / 2;
  const xs = widths.map((_, i) => {
    const x = edge + slot(i) / 2;
    edge += slot(i);
    return x;
  });
  const shift =
    total > visibleW * 0.92 ? -xs[active] : visibleW > 4.5 ? Math.min(visibleW * 0.16, visibleW / 2 - total / 2 - 0.25) : 0;
  return xs.map((x, i) => ({ x: x + shift, rot: i < active ? SIDE : i > active ? -SIDE : 0 }));
}
