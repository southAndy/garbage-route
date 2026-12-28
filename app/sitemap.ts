import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import routesData from "@/data/routes.json";
import type { GarbageRoute } from "@/lib/types";
import { cities, cityPath, districtPath, getDistricts, routePath } from "@/lib/repository";

const routes = routesData as GarbageRoute[];

/**
 * A hub page lists routes, so it last changed when the newest of them was synced.
 * `syncedAt` only moves when the official source data changes, not on every check.
 */
function latestSync(items: GarbageRoute[]) {
  let latest: string | undefined;
  for (const route of items) {
    // ISO 8601 UTC timestamps sort correctly as strings.
    if (!latest || route.source.syncedAt > latest) latest = route.source.syncedAt;
  }
  return latest;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const allRoutesSyncedAt = latestSync(routes);

  return [
    {
      url: siteUrl,
      lastModified: allRoutesSyncedAt,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/routes`,
      lastModified: allRoutesSyncedAt,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      // Loaded from the official CSV at request time; there is no trustworthy change date to declare.
      url: `${siteUrl}/collection-points`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...cities.map((city) => ({
      url: `${siteUrl}${cityPath(city.code)}`,
      lastModified: latestSync(routes.filter((route) => route.cityCode === city.code)),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...cities.flatMap((city) => getDistricts(city.code).map((district) => ({
      url: `${siteUrl}${districtPath(city.code, district.slug)}`,
      lastModified: latestSync(routes.filter((route) => route.cityCode === city.code && route.districtSlug === district.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))),
    ...routes.map((route) => ({
      url: `${siteUrl}${routePath(route)}`,
      lastModified: route.source.syncedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
