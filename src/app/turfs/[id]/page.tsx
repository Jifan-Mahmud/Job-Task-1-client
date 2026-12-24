import { Suspense } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { TurfDetailClient } from "@/components/turfs/TurfDetailClient";

interface TurfDetailPageProps {
  params: Promise<{ id: string }>;
}

async function TurfDetailLoader({ params }: TurfDetailPageProps) {
  const { id } = await params;
  return <TurfDetailClient turfIdOrSlug={id} />;
}

export default function TurfDetailPage({ params }: TurfDetailPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-8">
              <div className="h-8 w-56 animate-pulse rounded bg-[var(--fb-raised)]" />
              <div className="mt-6 h-96 animate-pulse rounded-[16px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
            </div>
          }
        >
          <TurfDetailLoader params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
