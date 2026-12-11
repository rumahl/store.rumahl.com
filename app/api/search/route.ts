import {NextResponse} from "next/server";
import {allCatalogApps, getCatalog} from "@/lib/catalog";
import {MAX_SEARCH_QUERY, searchApps} from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const trimmed = query.trim().slice(0, MAX_SEARCH_QUERY);
  if (!trimmed) {
    return NextResponse.json({results: []}, {headers: {"Cache-Control": "no-store"}});
  }
  try {
    const catalog = await getCatalog();
    const results = searchApps(allCatalogApps(catalog), trimmed).map((app) => ({
      id: app.id,
      title: app.title,
      summary: app.summary,
      iconUrl: app.iconUrl,
      categories: app.categories.slice(0, 2),
      publisher: app.publisher,
      signed: app.signed,
      showcase: app.showcase,
      system: app.system ?? null,
    }));
    return NextResponse.json({results}, {headers: {"Cache-Control": "no-store"}});
  } catch {
    return NextResponse.json({results: []}, {status: 503, headers: {"Cache-Control": "no-store"}});
  }
}
