import { NextResponse } from "next/server";
import { decodeVinWithNhtsa, publicSuggestedVin } from "@/lib/vinDecode";
import { isValidVinFormat, normalizeVin } from "@/lib/vin";

export async function POST(req: Request) {
  let vin = "";
  try {
    const body = (await req.json()) as { vin?: string };
    vin = normalizeVin(String(body.vin || ""));
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (!isValidVinFormat(vin)) {
    return NextResponse.json({ ok: false, error: "VIN format is not valid." }, { status: 400 });
  }

  const decoded = await decodeVinWithNhtsa(vin);
  return NextResponse.json({
    ok: decoded.ok,
    vin: decoded.vin,
    year: decoded.year,
    make: decoded.make,
    model: decoded.model,
    label: decoded.label,
    errorCode: decoded.errorCode,
    suggestedVin: publicSuggestedVin(decoded.suggestedVin),
    unavailable: decoded.unavailable,
  });
}
