import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { canAccessAdminPath, homeForRole, readSession } from "@/lib/auth";
import { AdminChrome } from "@/components/admin/AdminChrome";

function isPublicAdminAuthPath(pathname: string) {
  return (
    pathname === "/admin/login" ||
    pathname.startsWith("/admin/login/") ||
    pathname === "/admin/developer/login" ||
    pathname.startsWith("/admin/developer/login/")
  );
}

export async function AdminLayoutGate({ children }: { children: React.ReactNode }) {
  const pathname = (await headers()).get("x-pathname") || "";
  const isAuthPage = isPublicAdminAuthPath(pathname);
  const session = await readSession();

  if (isAuthPage) {
    if (session) redirect(homeForRole(session.role));
    return <div className="min-h-screen bg-mist">{children}</div>;
  }

  if (!session) {
    const wantsDeveloper =
      pathname.startsWith("/admin/blog") ||
      pathname.startsWith("/admin/careers") ||
      pathname.startsWith("/admin/client-review");
    redirect(wantsDeveloper ? "/admin/developer/login" : "/admin/login");
  }

  if (!canAccessAdminPath(session.role, pathname)) {
    redirect(homeForRole(session.role));
  }

  return (
    <AdminChrome email={session.email} name={session.name} role={session.role}>
      {children}
    </AdminChrome>
  );
}
