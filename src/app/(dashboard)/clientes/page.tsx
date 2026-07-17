import {
  createClientAction,
  deleteClientAction,
  updateClientAction,
} from "@/lib/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const clients = await prisma.client.findMany({
    include: { _count: { select: { contracts: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <p className="text-xs tracking-[0.25em] text-vf-muted uppercase">Cadastros</p>
        <h1 className="vf-display mt-2 text-3xl text-vf-charcoal">Clientes</h1>
        <p className="mt-2 text-vf-muted">Empresas para as quais você presta serviço.</p>
      </header>

      <section className="vf-panel p-5">
        <h2 className="vf-display text-xl text-vf-charcoal">Novo cliente</h2>
        <form action={createClientAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className="vf-input" name="name" placeholder="Nome" required />
          <input className="vf-input" name="notes" placeholder="Notas (opcional)" />
          <button type="submit" className="vf-btn vf-btn-primary">
            Adicionar
          </button>
        </form>
      </section>

      <section className="space-y-4">
        {clients.map((client) => (
          <article key={client.id} className="vf-panel p-5">
            <form action={updateClientAction} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input type="hidden" name="id" value={client.id} />
              <input className="vf-input" name="name" defaultValue={client.name} required />
              <input
                className="vf-input"
                name="notes"
                defaultValue={client.notes ?? ""}
                placeholder="Notas"
              />
              <button type="submit" className="vf-btn vf-btn-ghost">
                Salvar
              </button>
            </form>
            <div className="mt-3 flex items-center justify-between gap-3 text-sm text-vf-muted">
              <span>{client._count.contracts} contrato(s)</span>
              <form action={deleteClientAction}>
                <input type="hidden" name="id" value={client.id} />
                <button type="submit" className="vf-btn vf-btn-danger text-xs">
                  Excluir
                </button>
              </form>
            </div>
          </article>
        ))}
        {clients.length === 0 ? (
          <p className="vf-panel px-4 py-6 text-center text-vf-muted">Nenhum cliente ainda.</p>
        ) : null}
      </section>
    </div>
  );
}
