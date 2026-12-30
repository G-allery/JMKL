import { Suspense } from "react";
import { connection } from "next/server";
import { ExperienceShell } from "@/components/ExperienceShell";
import { loadSiteBundle } from "@/lib/data";

async function TimeCapsuleLoader() {
  await connection();
  const bundle = await loadSiteBundle({ includeUnpublished: false });
  return <ExperienceShell bundle={bundle} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#12100e] text-[#C5A46D]">
          <span className="font-editorial text-xl tracking-[0.25em] uppercase opacity-75">
            VIII
          </span>
        </div>
      }
    >
      <TimeCapsuleLoader />
    </Suspense>
  );
}
