"use client";

import { useState } from "react";
import { BANK_ACCOUNT } from "@/config/payments";
import { formatPrice } from "@/lib/format";

/** Datos de la cuenta con botón para copiar el número. */
export function BankDetails({ total }: { total: number }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(BANK_ACCOUNT.number.replaceAll("-", ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-gold/40 bg-gold/5 p-4 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <dt className="text-muted">Banco</dt>
        <dd>{BANK_ACCOUNT.bank}</dd>
        <dt className="text-muted">Tipo</dt>
        <dd>{BANK_ACCOUNT.type}</dd>
        <dt className="text-muted">Cuenta</dt>
        <dd className="flex flex-wrap items-center gap-x-3">
          <span className="font-semibold tabular-nums">{BANK_ACCOUNT.number}</span>
          <button type="button" onClick={copy} className="text-gold underline-offset-4 hover:underline">
            {copied ? "¡Copiado!" : "Copiar"}
          </button>
        </dd>
        <dt className="text-muted">A nombre de</dt>
        <dd>{BANK_ACCOUNT.holder}</dd>
        <dt className="text-muted">Monto</dt>
        <dd className="font-semibold text-gold">{formatPrice(total)}</dd>
      </dl>
      <p className="mt-3 text-muted">Después de pagar, manda la foto del comprobante por WhatsApp con tu número de pedido.</p>
    </div>
  );
}
