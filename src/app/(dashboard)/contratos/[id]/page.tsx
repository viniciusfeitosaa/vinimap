import Link from "next/link";
import { notFound } from "next/navigation";
import {
  deletePaymentAction,
  markPaymentReceivedAction,
  updateContractAction,
  upsertPaymentAction,
} from "@/lib/actions";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { formatBRL, MONTH_NAMES, monthLabel } from "@/lib/money";

export const dynamic = "force-dynamic";

function toDateInput(value: Date | null | undefined) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

export default async function ContratoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [contract, clients] = await Promise.all([
    prisma.contract.findUnique({
      where: { id },
      include: {
        client: true,
        payments: { orderBy: [{ year: "asc" }, { month: "asc" }] },
      },
    }),
    prisma.client.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!contract) notFound();

  const receivedTotal = contract.payments
    .filter((p) => p.status === "recebido")
    .reduce((sum, p) => sum + p.amountCents, 0);
  const plannedTotal = contract.payments
    .filter((p) => p.status !== "recebido")
    .reduce((sum, p) => sum + p.amountCents, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header>
        <Link href="/contratos" className="text-sm font-semibold text-vf-blue">
          ← Contratos
        </Link>
        <h1 className="vf-display mt-3 text-3xl text-vf-charcoal">{contract.title}</h1>
        <p className="mt-2 text-vf-muted">
          Cliente: <strong>{contract.client.name}</strong>
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <span>
            Recebido: <strong className="text-vf-success">{formatBRL(receivedTotal)}</strong>
          </span>
          <span>
            Previsto: <strong className="text-vf-blue">{formatBRL(plannedTotal)}</strong>
          </span>
        </div>
      </header>

      <section className="vf-panel p-6">
        <h2 className="vf-display text-xl text-vf-charcoal">Editar contrato</h2>
        <form action={updateContractAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={contract.id} />
          <label className="block text-sm font-semibold sm:col-span-2">
            Título
            <input className="vf-input mt-1" name="title" defaultValue={contract.title} required />
          </label>
          <label className="block text-sm font-semibold">
            Cliente
            <select className="vf-input mt-1" name="clientId" defaultValue={contract.clientId}>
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
              defaultValue={(contract.baseAmountCents / 100).toFixed(2).replace(".", ",")}
              required
            />
          </label>
          <label className="block text-sm font-semibold">
            Início
            <input
              className="vf-input mt-1"
              type="date"
              name="startDate"
              defaultValue={toDateInput(contract.startDate)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Fim
            <input
              className="vf-input mt-1"
              type="date"
              name="endDate"
              defaultValue={toDateInput(contract.endDate)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Status
            <select className="vf-input mt-1" name="status" defaultValue={contract.status}>
              <option value="ativo">Ativo</option>
              <option value="encerrado">Encerrado</option>
            </select>
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Notas
            <textarea
              className="vf-input mt-1 min-h-20"
              name="notes"
              defaultValue={contract.notes ?? ""}
            />
          </label>
          <button type="submit" className="vf-btn vf-btn-primary sm:col-span-2">
            Salvar contrato
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="vf-display text-2xl text-vf-charcoal">Pagamentos mês a mês</h2>
        </div>

        <form action={upsertPaymentAction} className="vf-panel grid gap-3 p-5 md:grid-cols-6">
          <input type="hidden" name="contractId" value={contract.id} />
          <label className="text-sm font-semibold md:col-span-1">
            Ano
            <input className="vf-input mt-1" type="number" name="year" defaultValue={2026} required />
          </label>
          <label className="text-sm font-semibold md:col-span-1">
            Mês
            <select className="vf-input mt-1" name="month" defaultValue={1}>
              {MONTH_NAMES.map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Valor (R$)
            <input
              className="vf-input mt-1"
              name="amount"
              placeholder="2.000,00"
              required
            />
          </label>
          <label className="text-sm font-semibold md:col-span-1">
            Status
            <select className="vf-input mt-1" name="status" defaultValue="previsto">
              <option value="previsto">Previsto</option>
              <option value="recebido">Recebido</option>
              <option value="atrasado">Atrasado</option>
            </select>
          </label>
          <div className="flex items-end md:col-span-1">
            <button type="submit" className="vf-btn vf-btn-primary w-full">
              Adicionar
            </button>
          </div>
        </form>

        <div className="overflow-x-auto vf-panel">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-vf-line text-xs tracking-wide text-vf-muted uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Competência</th>
                <th className="px-4 py-3 font-semibold">Valor</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {contract.payments.map((payment) => (
                <tr key={payment.id} className="border-b border-vf-line/70 last:border-0 align-top">
                  <td className="px-4 py-3 font-medium">
                    {monthLabel(payment.month, payment.year)}
                  </td>
                  <td className="px-4 py-3">{formatBRL(payment.amountCents)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {payment.status !== "recebido" ? (
                        <form action={markPaymentReceivedAction}>
                          <input type="hidden" name="id" value={payment.id} />
                          <input type="hidden" name="contractId" value={contract.id} />
                          <button type="submit" className="vf-btn vf-btn-primary text-xs">
                            Marcar recebido
                          </button>
                        </form>
                      ) : null}
                      <form action={upsertPaymentAction} className="flex flex-wrap gap-2">
                        <input type="hidden" name="id" value={payment.id} />
                        <input type="hidden" name="contractId" value={contract.id} />
                        <input type="hidden" name="year" value={payment.year} />
                        <input type="hidden" name="month" value={payment.month} />
                        <input
                          className="vf-input w-28"
                          name="amount"
                          defaultValue={(payment.amountCents / 100)
                            .toFixed(2)
                            .replace(".", ",")}
                        />
                        <select
                          className="vf-input w-32"
                          name="status"
                          defaultValue={payment.status}
                        >
                          <option value="previsto">Previsto</option>
                          <option value="recebido">Recebido</option>
                          <option value="atrasado">Atrasado</option>
                        </select>
                        <button type="submit" className="vf-btn vf-btn-ghost text-xs">
                          Atualizar
                        </button>
                      </form>
                      <form action={deletePaymentAction}>
                        <input type="hidden" name="id" value={payment.id} />
                        <input type="hidden" name="contractId" value={contract.id} />
                        <button type="submit" className="vf-btn vf-btn-danger text-xs">
                          Excluir
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {contract.payments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-vf-muted">
                    Nenhum pagamento lançado.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
