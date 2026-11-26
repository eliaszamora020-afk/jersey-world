import { gsap, MOTION_OK } from "./gsap";

/**
 * Una copia de la foto vuela en arco desde `from` hasta el botón del carrito y lo
 * hace rebotar. Resuelve al aterrizar (o enseguida si se pidió reducir movimiento).
 */
export function flyToCart(src: string, from: DOMRect) {
  const target = document.querySelector<HTMLElement>("[data-cart-button]");
  if (!target || !matchMedia(MOTION_OK).matches) return Promise.resolve();

  const to = target.getBoundingClientRect();
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  Object.assign(img.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: "contain",
    zIndex: "60",
    pointerEvents: "none",
    filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.5))",
  });
  document.body.appendChild(img);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = 40 / Math.max(from.width, 1);

  return new Promise<void>((resolve) => {
    gsap
      .timeline({
        onComplete: () => {
          img.remove();
          resolve();
        },
      })
      // x lineal e y con "back.in": la camisa primero se eleva y luego cae en el carrito
      .to(img, { x: dx, duration: 0.7, ease: "power1.inOut" }, 0)
      .to(img, { y: dy, duration: 0.7, ease: "back.in(1.6)" }, 0)
      .to(img, { scale, rotate: 18, duration: 0.7, ease: "power2.in" }, 0)
      .to(img, { opacity: 0, duration: 0.12 }, 0.62)
      .fromTo(target, { scale: 1 }, { scale: 1.18, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 0.64);
  });
}
