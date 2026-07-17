import { updateCompanyProfileAction } from "@/lib/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const profile = await prisma.companyProfile.findFirst();

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl vf-panel p-6 text-vf-muted">
        Perfil MEI ainda não foi seedado. Rode <code>npm run db:seed</code>.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <p className="text-xs tracking-[0.25em] text-vf-muted uppercase">Empresa</p>
        <h1 className="vf-display mt-2 text-3xl text-vf-charcoal">Perfil MEI</h1>
        <p className="mt-2 text-vf-muted">
          Dados cadastrais usados na identidade do dashboard.
        </p>
      </header>

      <form action={updateCompanyProfileAction} className="vf-panel space-y-4 p-6">
        <input type="hidden" name="id" value={profile.id} />
        <label className="block text-sm font-semibold">
          Razão social / Nome empresarial
          <input
            className="vf-input mt-1"
            name="legalName"
            defaultValue={profile.legalName}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Nome fantasia
          <input
            className="vf-input mt-1"
            name="tradeName"
            defaultValue={profile.tradeName ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold">
          CNPJ
          <input className="vf-input mt-1" name="cnpj" defaultValue={profile.cnpj} required />
        </label>
        <label className="block text-sm font-semibold">
          Código de tributação nacional
          <input
            className="vf-input mt-1"
            name="taxCode"
            defaultValue={profile.taxCode}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Descrição do serviço
          <textarea
            className="vf-input mt-1 min-h-28"
            name="serviceDescription"
            defaultValue={profile.serviceDescription}
            required
          />
        </label>
        <button type="submit" className="vf-btn vf-btn-primary">
          Salvar perfil
        </button>
      </form>
    </div>
  );
}
