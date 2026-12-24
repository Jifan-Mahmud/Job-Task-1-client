import { Suspense } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { ExploreTurfsClient } from "@/components/turfs/ExploreTurfsClient";

export const metadata = {
  title: "Explore turfs — Fieldbook",
};

export default function TurfsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-8">
              <div className="h-9 w-64 animate-pulse rounded bg-[var(--fb-raised)]" />
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-72 animate-pulse rounded-[12px] bg-[var(--fb-surface)] border border-[var(--fb-border)]"
                  />
                ))}
              </div>
            </div>
          }
        >
          <ExploreTurfsClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
