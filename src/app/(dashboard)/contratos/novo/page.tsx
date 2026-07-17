import Link from "next/link";
import { createContractAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NovoContratoPage() {
  const clients = await prisma.client.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <Link href="/contratos" className="text-sm font-semibold text-vf-blue">
          ← Voltar
        </Link>
        <h1 className="vf-display mt-3 text-3xl text-vf-charcoal">Novo contrato</h1>
      </header>

      {clients.length === 0 ? (
        <p className="vf-panel p-5 text-vf-muted">
          Cadastre um cliente antes de criar um contrato.{" "}
          <Link href="/clientes" className="font-semibold text-vf-blue">
            Ir para clientes
          </Link>
        </p>
      ) : (
        <form action={createContractAction} className="vf-panel space-y-4 p-6">
          <label className="block text-sm font-semibold">
            Título
            <input className="vf-input mt-1" name="title" required />
          </label>
          <label className="block text-sm font-semibold">
            Cliente
            <select className="vf-input mt-1" name="clientId" required defaultValue="">
              <option value="" disabled>
                Selecione
              </option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Valor base (R$)
            <input
              className="vf-input mt-1"
              name="baseAmount"
              placeholder="2.124,62"
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Início
              <input className="vf-input mt-1" type="date" name="startDate" />
            </label>
            <label className="block text-sm font-semibold">
              Fim
              <input className="vf-input mt-1" type="date" name="endDate" />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Status
            <select className="vf-input mt-1" name="status" defaultValue="ativo">
              <option value="ativo">Ativo</option>
              <option value="encerrado">Encerrado</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Notas
            <textarea className="vf-input mt-1 min-h-24" name="notes" />
          </label>
          <button type="submit" className="vf-btn vf-btn-primary">
            Criar contrato
          </button>
        </form>
      )}
    </div>
  );
}
