import { describe, expect, it } from "vitest";
import routesData from "@/data/routes.json";
import type { GarbageRoute } from "@/lib/types";
import { siteUrl } from "@/lib/site-url";
import sitemap from "./sitemap";

const routes = routesData as GarbageRoute[];
const entries = sitemap();
const byUrl = new Map(entries.map((entry) => [entry.url, entry]));
const newest = (items: GarbageRoute[]) => items.map((route) => route.source.syncedAt).sort().at(-1);

describe("sitemap lastModified", () => {
  it("dates the home page and the route index by the newest route sync", () => {
    expect(byUrl.get(siteUrl)?.lastModified).toBe(newest(routes));
    expect(byUrl.get(`${siteUrl}/routes`)?.lastModified).toBe(newest(routes));
  });

  it("dates each city and district page by the newest sync among its own routes", () => {
    const sample = routes[0];
    const city = sample.cityCode.toLowerCase();
    const inCity = routes.filter((route) => route.cityCode === sample.cityCode);
    const inDistrict = inCity.filter((route) => route.districtSlug === sample.districtSlug);

    expect(byUrl.get(`${siteUrl}/routes/${city}`)?.lastModified).toBe(newest(inCity));
    expect(byUrl.get(`${siteUrl}/routes/${city}/${sample.districtSlug}`)?.lastModified).toBe(newest(inDistrict));
  });

  it("leaves only the collection points page undated, since its data is fetched at request time", () => {
    const undated = entries.filter((entry) => !entry.lastModified).map((entry) => entry.url);
    expect(undated).toEqual([`${siteUrl}/collection-points`]);
  });
});
