import Link from "next/link";
import manifest from "@/data/manifest.json";
import DistrictIndex from "./district-index";

const count = (value: number) => value.toLocaleString("en-US");

/**
 * Server-rendered text and links shown below the homepage map. The explorer above it is a client app whose
 * static HTML has almost no text and no links into the site, so without this section a crawler finds nothing
 * on the homepage that describes the service or leads to the city and district pages.
 */
export default function HomeOverview() {
  const { districts, routes, stops } = manifest.totals;
  return (
    <>
      <section className="home-overview" aria-labelledby="home-overview-title">
        <p className="eyebrow">ABOUT</p>
        <h2 id="home-overview-title">查詢台北市、新北市垃圾車時間與停靠點</h2>
        <p>清運地圖整理臺北市與新北市政府公開的垃圾車資料，收錄 {count(districts)} 個行政區、{count(routes)} 條表定路線、{count(stops)} 個停靠點。輸入路名或地址，就能找到附近的停靠點與表定抵達時間；也可以依行政區瀏覽每條路線的完整停靠順序。</p>
        <p>資料每週與官方開放資料同步。這裡顯示的是表定時間，不是垃圾車即時位置；假日或臨時調整請以清潔隊公告為準。</p>
        <p className="home-overview-links">
          <Link href="/routes" prefetch={false}>依地區瀏覽所有路線 →</Link>
          <Link href="/collection-points" prefetch={false}>錯過垃圾車？找限時收受點 →</Link>
        </p>
      </section>
      <DistrictIndex />
    </>
  );
}
