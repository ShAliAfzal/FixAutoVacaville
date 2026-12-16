import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  checkLoginRateLimit,
  createSessionToken,
  hashIp,
  homeForRole,
  isAdminRole,
  recordLoginAttempt,
  setSessionCookie,
  verifyPassword,
  type AdminRole,
} from "@/lib/auth";
import { getClientIp } from "@/lib/geo";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
  portal: z.enum(["staff", "developer"]).default("staff"),
});

export async function POST(req: Request) {
  try {
    if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16) {
      console.error("[auth/login] AUTH_SECRET missing or too short");
      return NextResponse.json(
        { ok: false, error: "Server auth is not configured (AUTH_SECRET)." },
        { status: 500 },
      );
    }

    const ipHash = hashIp(getClientIp(req));
    if (!(await checkLoginRateLimit(ipHash))) {
      return NextResponse.json(
        { ok: false, error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 },
      );
    }

    let json: unknown;
    try {
      json = await req.json();
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      await recordLoginAttempt({ ipHash, success: false });
      return NextResponse.json({ ok: false, error: "Invalid credentials." }, { status: 401 });
    }

    const portal = parsed.data.portal as AdminRole;
    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      await recordLoginAttempt({ ipHash, email: parsed.data.email, success: false });
      return NextResponse.json({ ok: false, error: "Invalid credentials." }, { status: 401 });
    }

    const role: AdminRole = isAdminRole(user.role) ? user.role : "staff";
    if (role !== portal) {
      await recordLoginAttempt({ ipHash, email: user.email, success: false });
      return NextResponse.json(
        {
          ok: false,
          error:
            portal === "developer"
              ? "This login is for developer accounts only."
              : "This login is for shop staff only. Use the developer sign-in for content tools.",
        },
        { status: 403 },
      );
    }

    const token = await createSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role,
    });
    await setSessionCookie(token);
    await recordLoginAttempt({ ipHash, email: user.email, success: true });

    return NextResponse.json({
      ok: true,
      name: user.name,
      role,
      redirectTo: homeForRole(role),
    });
  } catch (err) {
    console.error("[auth/login]", err);
    const message = err instanceof Error ? err.message : "Login failed.";
    const dbHint =
      /sqlite|sqlserver|prisma|database|P1001|P1017|unable to open|EPERM|EACCES|login failed|timeout/i.test(
        message,
      )
        ? " Database is unreachable — check DATABASE_URL / SQL Server login and that the database exists."
        : "";
    return NextResponse.json(
      { ok: false, error: `Server error.${dbHint}`.trim() },
      { status: 500 },
    );
  }
}
