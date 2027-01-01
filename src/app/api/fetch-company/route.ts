import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/fetch-company
 * Validates the CIN and forwards the request to the Supabase edge function
 * `fetch-company-data`, which fetches data from MCA (data.gov.in), NSE and BSE
 * server-side and returns a structured payload.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const raw = String(body?.cin ?? "");
    const cin = raw.trim().toUpperCase().replace(/[\s-]/g, "");

    if (!/^[A-Z0-9]{21}$/.test(cin)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Invalid CIN. A CIN is a 21-character alphanumeric code, e.g. U29100DL1980PLC037562.",
          sources: [],
        },
        { status: 400 },
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) {
      return NextResponse.json(
        { ok: false, error: "Data service is not configured on the server. Please contact your administrator." },
        { status: 500 },
      );
    }

    const upstream = await fetch(`${supabaseUrl}/functions/fetch-company-data`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cin }),
    });

    const payload = (await upstream.json().catch(() => null)) as Record<string, unknown> | null;

    if (!upstream.ok) {
      const message =
        payload && typeof payload.error === "string"
          ? payload.error
          : `Data service returned an error (status ${upstream.status}).`;
      return NextResponse.json(
        { ok: false, error: message, sources: (payload?.sources as unknown[]) ?? [] },
        { status: 502 },
      );
    }

    return NextResponse.json(payload ?? { ok: false, error: "Unexpected response from data service." });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: `Could not reach the data service: ${err instanceof Error ? err.message : String(err)}`,
      },
      { status: 500 },
    );
  }
}
