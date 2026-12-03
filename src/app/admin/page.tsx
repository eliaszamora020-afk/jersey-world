import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/admin/Dashboard";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured, isAdmin } from "@/lib/adminAuth";
import { PERIODS, salesReport } from "@/lib/sales";

export const metadata: Metadata = { title: "Panel de ventas", robots: { index: false, follow: false } };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-24 md:px-10 md:pt-32">
      <Suspense fallback={<div className="min-h-[60dvh]" aria-busy />}>
        <AdminGate searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AdminGate({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  if (!adminConfigured()) {
    return <Notice title="Panel sin configurar">Falta la variable ADMIN_PASSWORD (mínimo 8 caracteres) en Vercel.</Notice>;
  }
  if (!(await isAdmin())) return <LoginForm />;

  const dias = (await searchParams).dias;
  const period = PERIODS.find((p) => p.id === dias) ?? PERIODS[1];
  const report = await salesReport(period.days);
  if (!report) {
    return <Notice title="Sin base de datos">Falta conectar Neon en Vercel (Storage → Neon). Los pedidos se empiezan a guardar en cuanto exista DATABASE_URL.</Notice>;
  }
  return <Dashboard report={report} period={period.id} />;
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-lg">
      <h1 className="font-display text-5xl font-black uppercase leading-none">{title}</h1>
      <p className="mt-4 text-muted">{children}</p>
    </div>
  );
}
