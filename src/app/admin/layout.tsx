import { Suspense } from "react";
import { AdminLayoutGate } from "@/components/admin/AdminLayoutGate";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-mist text-sm text-slate-600">
          Loading…
        </div>
      }
    >
      <AdminLayoutGate>{children}</AdminLayoutGate>
    </Suspense>
  );
}