import { loginAction } from "@/lib/actions";

function safeCallbackUrl(value?: string) {
  if (!value) return "/painel";
  // Only allow relative paths to avoid redirecting to localhost/0.0.0.0 behind preview
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "/painel";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const hasError = params.error === "CredentialsSignin";
  const callbackUrl = safeCallbackUrl(params.callbackUrl);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,58,110,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(11,58,110,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="absolute top-16 right-[12%] h-3 w-3 rounded-full bg-vf-blue/40 glow-dot" />
      <div className="absolute bottom-24 left-[18%] h-2 w-2 rounded-full bg-vf-blue-soft/50 glow-dot" />

      <div className="relative z-10 w-full max-w-md animate-fade-up text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-vf.svg"
          alt="Vinicius Feitosa — SERVIÇOS EM TI"
          width={220}
          height={190}
          className="mx-auto"
        />
        <h1 className="vf-display mt-2 text-3xl text-vf-charcoal sm:text-4xl">
          Vinicius Feitosa
        </h1>
        <p className="mt-2 text-sm tracking-[0.28em] text-vf-muted uppercase">
          Serviços em TI
        </p>
        <p className="mx-auto mt-4 max-w-sm text-base text-vf-muted animate-fade-up-delay">
          Acompanhe contratos e recebimentos do seu MEI em um só lugar.
        </p>

        <form action={loginAction} className="mt-8 space-y-4 text-left animate-fade-up-delay-2">
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
          <label className="block text-sm font-semibold text-vf-charcoal">
            E-mail
            <input
              className="vf-input mt-1"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="seu@email.com"
            />
          </label>
          <label className="block text-sm font-semibold text-vf-charcoal">
            Senha
            <input
              className="vf-input mt-1"
              type="password"
              name="password"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </label>
          {hasError ? (
            <p className="text-sm text-vf-danger">E-mail ou senha incorretos.</p>
          ) : null}
          <button type="submit" className="vf-btn vf-btn-primary w-full">
            Entrar no painel
          </button>
        </form>
      </div>
    </div>
  );
}
