import type { EnvSources, SourceExterneId } from "@/lib/externes/sources";

export type SiteHub = {
  id: SourceExterneId;
  nom: string;
  description: string;
  url: string;
  sigle: string;
  couleurBadge: string;
  suiviConfigure: boolean;
};

type DefinitionSite = {
  id: SourceExterneId;
  nom: string;
  description: string;
  urlEnv: string;
  tokenEnv: string;
  urlDefaut: string;
  sigle: string;
  couleurBadge: string;
};

const DEFINITIONS_SITES: readonly DefinitionSite[] = [
  {
    id: "nintendo-db",
    nom: "Nintendo DB",
    description: "Jeux Nintendo en boîte par console, régions JP / US / EU, guides et amiibo.",
    urlEnv: "NINTENDO_DB_URL",
    tokenEnv: "NINTENDO_DB_TOKEN",
    urlDefaut: "https://nintendo-db.vercel.app",
    sigle: "N",
    couleurBadge: "bg-[#e60012] text-white",
  },
  {
    id: "dragonball-db",
    nom: "Dragon Ball DB",
    description: "Mangas, livres, DVD/Blu-ray, cartes, jeux vidéo et figurines Dragon Ball.",
    urlEnv: "DRAGONBALL_DB_URL",
    tokenEnv: "DRAGONBALL_DB_TOKEN",
    urlDefaut: "https://dragonball-db.vercel.app",
    sigle: "★",
    couleurBadge: "bg-[#c84b00] text-white",
  },
  {
    id: "sega-db",
    nom: "Sega DB",
    description: "Tous les jeux édités par Sega, de la SG-1000 et Mega Drive jusqu'aux sorties modernes.",
    urlEnv: "SEGA_DB_URL",
    tokenEnv: "SEGA_DB_TOKEN",
    urlDefaut: "https://sega-db.vercel.app",
    sigle: "S",
    couleurBadge: "bg-[#0055a5] text-white",
  },
  {
    id: "capcom-db",
    nom: "Capcom DB",
    description: "Tous les jeux édités par Capcom : Arcade, Street Fighter, Resident Evil, Mega Man, Monster Hunter…",
    urlEnv: "CAPCOM_DB_URL",
    tokenEnv: "CAPCOM_DB_TOKEN",
    urlDefaut: "https://capcom-db.vercel.app",
    sigle: "C",
    couleurBadge: "bg-[#0c4da2] text-[#ffd24c]",
  },
  {
    id: "tezuka-db",
    nom: "Tezuka DB",
    description: "Les œuvres d'Osamu Tezuka publiées en France et au Japon, par format et période.",
    urlEnv: "TEZUKA_DB_URL",
    tokenEnv: "TEZUKA_DB_TOKEN",
    urlDefaut: "https://tezuka-db.vercel.app",
    sigle: "T",
    couleurBadge: "bg-[#b91c1c] text-white",
  },
];

function normaliserUrl(brut: string | undefined, defaut: string): string {
  const propre = brut?.trim();
  if (!propre) return defaut;
  try {
    const u = new URL(propre);
    if (u.protocol !== "http:" && u.protocol !== "https:") return defaut;
    return u.origin;
  } catch {
    return defaut;
  }
}

/** Retourne la liste ordonnée des bases de référence accessibles depuis le Hub. */
export function listerSitesHub(env: EnvSources = process.env): SiteHub[] {
  return DEFINITIONS_SITES.map((def) => {
    const url = normaliserUrl(env[def.urlEnv], def.urlDefaut);
    const hasUrl = def.id === "nintendo-db" || Boolean(env[def.urlEnv]?.trim());
    const hasToken = Boolean(env[def.tokenEnv]?.trim());
    return {
      id: def.id,
      nom: def.nom,
      description: def.description,
      url,
      sigle: def.sigle,
      couleurBadge: def.couleurBadge,
      suiviConfigure: hasUrl && hasToken,
    };
  });
}
