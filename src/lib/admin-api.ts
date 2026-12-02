import { NextResponse } from "next/server";
import { readSession, type AdminRole, type AdminSession } from "@/lib/auth";

export async function requireApiSession(roles?: AdminRole[]): Promise<
  | { session: AdminSession; error?: undefined }
  | { session?: undefined; error: NextResponse }
> {
  const session = await readSession();
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (roles && !roles.includes(session.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}
