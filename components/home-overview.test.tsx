import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import manifest from "@/data/manifest.json";
import { cities, cityPath, districtPath, getDistricts } from "@/lib/repository";
import HomeOverview from "./home-overview";

const html = renderToString(<HomeOverview />);

it("伺服器輸出的 HTML 含網站說明與資料規模", () => {
  expect(html).toContain("查詢台北市、新北市垃圾車時間與停靠點");
  expect(html).toContain(manifest.totals.routes.toLocaleString("en-US"));
  expect(html).toContain(manifest.totals.stops.toLocaleString("en-US"));
  expect(html).toContain("不是垃圾車即時位置");
});

it("伺服器輸出的 HTML 連到每個城市與行政區頁面", () => {
  for (const city of cities) {
    expect(html).toContain(`href="${cityPath(city.code)}"`);
    const districts = getDistricts(city.code);
    expect(districts.length).toBeGreaterThan(0);
    for (const district of districts) expect(html).toContain(`href="${districtPath(city.code, district.slug)}"`);
  }
});

it("伺服器輸出的 HTML 連到依地區瀏覽與限時收受點", () => {
  expect(html).toContain('href="/routes"');
  expect(html).toContain('href="/collection-points"');
});
