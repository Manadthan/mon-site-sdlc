import type { Metadata } from "next";
import Link from "next/link";
import { interrogerSourceExterne } from "@/lib/externes/sources";
import { listerSitesHub } from "@/lib/hub/sites";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hub — Mes sites & bases de référence",
  description: "Accès centralisé à Suivi de collections et aux bases Nintendo, Dragon Ball, Sega, Capcom et Tezuka.",
};

export default async function HubPage() {
  const sites = listerSitesHub();
  const supabase = await createSupabaseServerClient();

  const [compteCollections, statsExternes] = await Promise.all([
    supabase.from("collections").select("id", { count: "exact", head: true }),
    Promise.all(
      sites.map(async (site) => {
        if (!site.suiviConfigure) return { id: site.id, stats: null };
        const res = await interrogerSourceExterne(site.url);
        if (!res.ok) return { id: site.id, stats: null };
        return {
          id: site.id,
          stats: { owned: res.donnees.owned, total: res.donnees.total },
        };
      }),
    ),
  ]);

  const nbCollections = compteCollections.count ?? 0;
  const statsParSite = new Map(statsExternes.map((s) => [s.id, s.stats]));

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="flex items-center justify-between border-b border-bordure bg-surface pt-[max(env(safe-area-inset-top),12px)] pr-4 pb-3 pl-3">
        <div className="flex items-center gap-1.5">
          <Link
            href="/"
            aria-label="Retour à Mes collections"
            className="flex size-11 items-center justify-center rounded-full text-texte-doux"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <h1 className="text-[22px] font-bold tracking-tight">Hub</h1>
        </div>
        <span className="rounded-full bg-neutre px-2.5 py-1 text-xs font-semibold text-texte-doux">
          {sites.length + 1} sites
        </span>
      </header>

      <main className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-[max(env(safe-area-inset-bottom),28px)]">
        <section aria-labelledby="hub-suivi-titre" className="flex flex-col gap-2.5">
          <h2
            id="hub-suivi-titre"
            className="px-1 text-xs font-semibold tracking-wider text-texte-doux uppercase"
          >
            Suivi personnel
          </h2>
          <Link
            href="/"
            className="flex items-center gap-3.5 rounded-2xl border border-bordure bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-[0.99]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon.svg" alt="" width={44} height={44} className="size-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-base font-bold">Mes collections</span>
                <span className="shrink-0 rounded-full bg-neutre px-2.5 py-0.5 text-xs font-semibold text-texte-doux">
                  {nbCollections} {nbCollections > 1 ? "listes" : "liste"}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-snug text-texte-doux">
                Tableau de bord central, suivi multi-collections et partage.
              </p>
            </div>
          </Link>
        </section>

        <section aria-labelledby="hub-bases-titre" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h2
              id="hub-bases-titre"
              className="text-xs font-semibold tracking-wider text-texte-doux uppercase"
            >
              Bases de référence
            </h2>
            <Link href="/collections/new" className="text-xs font-semibold text-lien">
              + Lier une vue
            </Link>
          </div>

          <ul className="flex flex-col gap-3">
            {sites.map((site) => {
              const stats = statsParSite.get(site.id) ?? null;
              const pct =
                stats && stats.total > 0 ? Math.min(100, Math.round((stats.owned / stats.total) * 100)) : null;

              return (
                <li key={site.id}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 rounded-2xl border border-bordure bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-[0.99]"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${site.couleurBadge}`}
                    >
                      {site.sigle}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-base font-bold">{site.nom}</span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="shrink-0 text-icone"
                          aria-hidden="true"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-texte-doux">{site.description}</p>
                      {stats ? (
                        <div className="mt-2.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutre">
                            <div
                              className="h-full rounded-full bg-possede"
                              style={{ width: `${pct ?? 0}%` }}
                            />
                          </div>
                          <span className="shrink-0 text-[11px] font-semibold text-texte-doux tabular-nums">
                            {stats.owned} / {stats.total}
                          </span>
                        </div>
                      ) : (
                        <p className="mt-2 truncate text-[11px] font-medium text-texte-doux">
                          {site.url.replace(/^https?:\/\//, "")}
                        </p>
                      )}
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
