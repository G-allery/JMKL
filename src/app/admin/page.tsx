import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { loadSiteBundle } from "@/lib/data";
import { requireAdminUser } from "@/lib/supabase/server";

async function AdminLoader() {
  await connection();
  const auth = await requireAdminUser();
  if (!auth.ok) {
    redirect("/admin/login");
  }
  const bundle = await loadSiteBundle({ includeUnpublished: true });
  return (
    <AdminDashboard
      initialBundle={bundle}
      adminEmail={auth.user.email ?? "admin"}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#12100e] text-[#C5A46D]">
          <span className="font-editorial text-xl tracking-[0.22em] uppercase">
            Loading Studio...
          </span>
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
