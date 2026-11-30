import {NextResponse} from "next/server";
import {getCatalog} from "@/lib/catalog";

export const dynamic = "force-dynamic";

/** Canonical store index at the domain root, for clients that only need a domain. */
export async function GET() {
  try {
    const catalog = await getCatalog();
    return NextResponse.json(catalog, {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      {error: "catalog-unavailable"},
      {status: 503, headers: {"Cache-Control": "no-store", "Access-Control-Allow-Origin": "*", "X-Content-Type-Options": "nosniff"}},
    );
  }
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Max-Age": "86400",
    },
  });
}
