"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="mx-auto max-w-sm pt-10">
      <h1 className="font-display text-5xl font-black uppercase leading-none">Panel de ventas</h1>
      <p className="mt-3 text-muted">Solo para la tienda.</p>
      <label htmlFor="admin-password" className="mt-8 block text-sm font-semibold text-chalk/80">
        Contraseña
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "admin-error" : undefined}
        className="mt-1.5 h-12 w-full border border-line bg-ink px-3 text-base text-chalk focus:border-gold focus:outline-none aria-[invalid=true]:border-gold"
      />
      {error && (
        <p id="admin-error" role="alert" className="mt-2 text-sm text-gold">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-5 h-12 w-full bg-gold font-display text-lg font-black uppercase tracking-wider text-ink disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
