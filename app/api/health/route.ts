import {NextResponse} from "next/server";
import {catalogConfigured} from "@/lib/catalog";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "store.rumahl.com",
    catalogConfigured: catalogConfigured(),
    time: new Date().toISOString(),
  }, {
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
