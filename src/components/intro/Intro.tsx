import Image from "next/image";
import logo from "../../../public/brand/logo-claro.png";
import { IntroGate } from "./IntroGate";
import "./intro.css";

const SEEN_KEY = "jw-intro";

// Corre mientras se lee el HTML, antes de que cargue React:
// - si ya se vio en esta pestaña (o es el panel /admin), se apaga sin mostrar ni un cuadro;
// - si no, un toque o una tecla la saltan desde el primer momento.
const gate = `(function(){var el=document.getElementById("intro");if(!el)return;
try{if(location.pathname.indexOf("/admin")===0||sessionStorage.getItem("${SEEN_KEY}")){el.setAttribute("data-off","");return}}catch(e){}
function skip(){el.setAttribute("data-skip","")}
el.addEventListener("pointerdown",skip);addEventListener("keydown",skip);
el.addEventListener("animationend",function(e){if(e.target===el&&!e.pseudoElement)removeEventListener("keydown",skip)})})()`;

/**
 * Intro "Golazo": el balón entra, pega en la red y aparece el logo; luego el telón sube.
 * Es CSS puro para que arranque con el HTML (sin esperar el JS) y se cierre sola aunque el JS falle.
 * Una vez por pestaña, se salta con un toque o una tecla y no sale con "reducir movimiento".
 */
export function Intro() {
  return (
    <>
      <IntroGate id="intro" seenKey={SEEN_KEY} className="intro">
        <div className="intro-net" />
        <div className="intro-stage">
          <div className="intro-ring" />
          <div className="intro-ball-path">
            <Ball className="intro-ball" />
          </div>
          {["intro-top", "intro-bar", "intro-bottom"].map((part) => (
            <Image
              key={part}
              src={logo}
              alt=""
              fill
              sizes="300px"
              loading="eager"
              fetchPriority="high"
              className={`intro-part ${part}`}
            />
          ))}
        </div>
      </IntroGate>
      <script dangerouslySetInnerHTML={{ __html: gate }} />
    </>
  );
}

/** Pentágono de radio r centrado en (cx, cy), girado `turn` grados. */
const pentagon = (cx: number, cy: number, r: number, turn = 0) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = ((turn - 90 + i * 72) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** Punto a distancia r del centro, en la dirección de la punta i del pentágono central. */
const spoke = (i: number, r: number) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)] as const;
};

function Ball({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <clipPath id="intro-ball">
          <circle cx="50" cy="50" r="47" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="47" fill="var(--color-chalk)" />
      <g clipPath="url(#intro-ball)" fill="var(--color-ink)" stroke="var(--color-ink)" strokeWidth="2.5">
        <polygon points={pentagon(50, 50, 15)} />
        {[0, 1, 2, 3, 4].map((i) => {
          const [x1, y1] = spoke(i, 15);
          const [x2, y2] = spoke(i, 33);
          const [cx, cy] = spoke(i, 44);
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} />
              <polygon points={pentagon(cx, cy, 12, i * 72 + 36)} />
            </g>
          );
        })}
      </g>
      <circle cx="50" cy="50" r="47" fill="none" stroke="var(--color-ink)" strokeWidth="3" />
    </svg>
  );
}
