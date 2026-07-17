import Link from "next/link";
import { deleteContractAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function ContratosPage() {
  const contracts = await prisma.contract.findMany({
    include: {
      client: true,
      _count: { select: { payments: true } },
    },
    orderBy: [{ status: "asc" }, { title: "asc" }],
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.25em] text-vf-muted uppercase">Financeiro</p>
          <h1 className="vf-display mt-2 text-3xl text-vf-charcoal">Contratos</h1>
          <p className="mt-2 text-vf-muted">Vínculos com clientes e valores mensais.</p>
        </div>
        <Link href="/contratos/novo" className="vf-btn vf-btn-primary">
          Novo contrato
        </Link>
      </header>

      <div className="overflow-x-auto vf-panel">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-vf-line text-xs tracking-wide text-vf-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Título</th>
              <th className="px-4 py-3 font-semibold">Cliente</th>
              <th className="px-4 py-3 font-semibold">Valor base</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Pagamentos</th>
              <th className="px-4 py-3 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {contracts.map((contract) => (
              <tr key={contract.id} className="border-b border-vf-line/70 last:border-0">
                <td className="px-4 py-3">
                  <Link
                    href={`/contratos/${contract.id}`}
                    className="font-semibold text-vf-blue hover:underline"
                  >
                    {contract.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{contract.client.name}</td>
                <td className="px-4 py-3">{formatBRL(contract.baseAmountCents)}</td>
                <td className="px-4 py-3 capitalize">{contract.status}</td>
                <td className="px-4 py-3">{contract._count.payments}</td>
                <td className="px-4 py-3 text-right">
                  <form action={deleteContractAction}>
                    <input type="hidden" name="id" value={contract.id} />
                    <button type="submit" className="vf-btn vf-btn-danger text-xs">
                      Excluir
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {contracts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-vf-muted">
                  Nenhum contrato cadastrado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
