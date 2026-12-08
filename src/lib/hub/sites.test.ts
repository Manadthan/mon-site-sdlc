import { describe, expect, it } from "vitest";
import { listerSitesHub } from "./sites";

describe("listerSitesHub", () => {
  it("retourne les 5 bases de référence dans l'ordre avec leurs URL par défaut", () => {
    const sites = listerSitesHub({});
    expect(sites.map((s) => s.id)).toEqual([
      "nintendo-db",
      "dragonball-db",
      "sega-db",
      "capcom-db",
      "tezuka-db",
    ]);
    expect(sites[0]?.url).toBe("https://nintendo-db.vercel.app");
    expect(sites[2]?.url).toBe("https://sega-db.vercel.app");
    expect(sites[3]?.url).toBe("https://capcom-db.vercel.app");
    expect(sites[4]?.url).toBe("https://tezuka-db.vercel.app");
    expect(sites.every((s) => !s.suiviConfigure)).toBe(true);
  });

  it("marque le suivi configuré lorsque l'URL et le jeton sont renseignés", () => {
    const sites = listerSitesHub({
      NINTENDO_DB_TOKEN: "tok-n",
      SEGA_DB_URL: "https://sega-custom.vercel.app/path",
      SEGA_DB_TOKEN: "tok-s",
      TEZUKA_DB_URL: "not-a-url",
      TEZUKA_DB_TOKEN: "tok-t",
    });

    const nintendo = sites.find((s) => s.id === "nintendo-db");
    const sega = sites.find((s) => s.id === "sega-db");
    const tezuka = sites.find((s) => s.id === "tezuka-db");

    expect(nintendo?.suiviConfigure).toBe(true);
    expect(sega?.url).toBe("https://sega-custom.vercel.app");
    expect(sega?.suiviConfigure).toBe(true);
    expect(tezuka?.url).toBe("https://tezuka-db.vercel.app");
  });
});
