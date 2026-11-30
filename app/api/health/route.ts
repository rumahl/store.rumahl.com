import {NextResponse} from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "store.rumahl.com",
    catalogConfigured: Boolean(process.env.CATALOG_URL || process.env.CATALOG_FILE),
    time: new Date().toISOString(),
  }, {
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
