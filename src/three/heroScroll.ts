/**
 * Puente entre el scroll de la página (ScrollTrigger) y la escena del vestidor,
 * sin pasar por React: el hero escribe, el riel lee en cada cuadro.
 */
export const heroScroll = {
  /** 0 = hero arriba del todo, 1 = hero fuera de pantalla. */
  progress: 0,
  /** Velocidad del scroll en px/s (se amortigua en la escena). */
  velocity: 0,
  /** La escena lo registra para pedir un cuadro nuevo (frameloop="demand"). */
  invalidate: null as null | (() => void),
};
