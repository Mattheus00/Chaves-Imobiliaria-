import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  navigation?: ReactNode;
};

export default function AdminFrame({ children, navigation }: Props) {
  return (
    <>
      <header className="border-b border-white/20 bg-primary text-white">
        <div className="flex min-h-20 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 md:min-h-[96px] md:flex-nowrap md:gap-x-8">
          <a className="shrink-0" href="/admin">
            <img
              src="/logo.png"
              alt="Chaves Imóveis — Empreendimentos Imobiliários"
              width={200}
              height={54}
              className="h-auto w-36 sm:w-[168px] md:w-[200px]"
            />
          </a>

          {navigation && (
            <nav
              aria-label="Seções do painel de imóveis"
              className="order-last flex w-full flex-wrap gap-1 md:order-none md:w-auto"
            >
              {navigation}
            </nav>
          )}

          <div className="ml-auto flex shrink-0 items-center gap-3 whitespace-nowrap text-sm sm:gap-4 sm:text-base">
            <a
              className="hover:underline underline-offset-[6px]"
              href="/"
              target="_blank"
              rel="noopener"
            >
              Ver site
            </a>
            <form method="POST" action="/api/admin/logout">
              <button type="submit" className="btn btn-outline !min-h-[42px] !px-4 text-[15px]">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-admin px-[var(--pad)] py-8 md:py-12">
        {children}
      </main>
    </>
  );
}
