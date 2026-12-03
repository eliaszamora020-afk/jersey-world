"use client";

import { useEffect } from "react";
import { beacon } from "@/lib/beacon";

const VISITOR_KEY = "jw-visitante";
const DAY_KEY = "jw-visita-dia";

/** Fecha de hoy en Honduras (AAAA-MM-DD). */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Tegucigalpa" });

/** Cuenta una visita por teléfono y por día para el panel (visitas → pedidos). Va una vez en el layout. */
export function VisitTracker() {
  useEffect(() => {
    // El panel de la tienda no cuenta como visita
    if (location.pathname.startsWith("/admin")) return;
    try {
      const day = today();
      if (localStorage.getItem(DAY_KEY) === day) return;
      let visitor = localStorage.getItem(VISITOR_KEY);
      if (!visitor) {
        visitor = crypto.randomUUID();
        localStorage.setItem(VISITOR_KEY, visitor);
      }
      beacon("/api/visitas", { visitor });
      localStorage.setItem(DAY_KEY, day);
    } catch {
      // Navegación privada sin localStorage: no se cuenta
    }
  }, []);
  return null;
}
