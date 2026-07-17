import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/money";
import { StatusBadge } from "@/components/status-badge";

export const dynamic = "force-dynamic";

export default async function PainelPage() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [receivedMonth, plannedMonth, receivedYtd, contracts, recentPayments, profile] =
    await Promise.all([
      prisma.monthlyPayment.aggregate({
        where: { year, month, status: "recebido" },
        _sum: { amountCents: true },
      }),
      prisma.monthlyPayment.aggregate({
        where: { year, month, status: { in: ["previsto", "atrasado"] } },
        _sum: { amountCents: true },
      }),
      prisma.monthlyPayment.aggregate({
        where: { year, status: "recebido" },
        _sum: { amountCents: true },
      }),
      prisma.contract.findMany({
        where: { status: "ativo" },
        include: {
          client: true,
          payments: {
            where: { year, month },
            take: 1,
          },
        },
        orderBy: { title: "asc" },
      }),
      prisma.monthlyPayment.findMany({
        where: { year, month },
        include: { contract: { include: { client: true } } },
        orderBy: [{ status: "asc" }, { amountCents: "desc" }],
      }),
      prisma.companyProfile.findFirst(),
    ]);

  const stats = [
    {
      label: "Recebido no mês",
      value: formatBRL(receivedMonth._sum.amountCents ?? 0),
      tone: "text-vf-success",
    },
    {
      label: "A receber no mês",
      value: formatBRL(plannedMonth._sum.amountCents ?? 0),
      tone: "text-vf-blue",
    },
    {
      label: "Recebido no ano",
      value: formatBRL(receivedYtd._sum.amountCents ?? 0),
      tone: "text-vf-charcoal",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="animate-fade-up">
        <p className="text-xs tracking-[0.25em] text-vf-muted uppercase">Painel</p>
        <h1 className="vf-display mt-2 text-3xl text-vf-charcoal sm:text-4xl">
          {profile?.tradeName ?? "Vinicius Feitosa"}
        </h1>
        <p className="mt-2 max-w-2xl text-vf-muted">
          Visão mensal dos recebimentos dos seus contratos MEI.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3 animate-fade-up-delay">
        {stats.map((stat) => (
          <div key={stat.label} className="vf-panel px-5 py-5">
            <p className="text-xs tracking-[0.18em] text-vf-muted uppercase">{stat.label}</p>
            <p className={`vf-display mt-3 text-2xl ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="animate-fade-up-delay-2">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="vf-display text-2xl text-vf-charcoal">Contratos ativos</h2>
          <Link href="/contratos/novo" className="vf-btn vf-btn-primary text-sm">
            Novo contrato
          </Link>
        </div>
        <div className="overflow-x-auto vf-panel">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-vf-line text-xs tracking-wide text-vf-muted uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Contrato</th>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-4 py-3 font-semibold">Valor base</th>
                <th className="px-4 py-3 font-semibold">Mês atual</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => {
                const payment = contract.payments[0];
                return (
                  <tr key={contract.id} className="border-b border-vf-line/70 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/contratos/${contract.id}`}
                        className="font-semibold text-vf-blue hover:underline"
                      >
                        {contract.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-vf-charcoal">{contract.client.name}</td>
                    <td className="px-4 py-3">{formatBRL(contract.baseAmountCents)}</td>
                    <td className="px-4 py-3">
                      {payment ? (
                        <span className="inline-flex items-center gap-2">
                          {formatBRL(payment.amountCents)}
                          <StatusBadge status={payment.status} />
                        </span>
                      ) : (
                        <span className="text-vf-muted">Sem lançamento</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {contracts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-vf-muted">
                    Nenhum contrato ativo ainda.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="vf-display mb-4 text-2xl text-vf-charcoal">Lançamentos do mês</h2>
        <ul className="space-y-2">
          {recentPayments.map((payment) => (
            <li
              key={payment.id}
              className="vf-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div>
                <p className="font-semibold text-vf-charcoal">{payment.contract.client.name}</p>
                <p className="text-sm text-vf-muted">{payment.contract.title}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{formatBRL(payment.amountCents)}</span>
                <StatusBadge status={payment.status} />
              </div>
            </li>
          ))}
          {recentPayments.length === 0 ? (
            <li className="vf-panel px-4 py-6 text-center text-vf-muted">
              Sem pagamentos cadastrados para este mês.
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
