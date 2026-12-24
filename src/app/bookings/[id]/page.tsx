import { Suspense } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { BookingReceiptClient } from "@/components/checkout/BookingReceiptClient";

interface BookingPageProps {
  params: Promise<{ id: string }>;
}

async function BookingLoader({ params }: BookingPageProps) {
  const { id } = await params;
  return <BookingReceiptClient bookingId={id} />;
}

export default function BookingDetailPage({ params }: BookingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <div className="no-print">
        <Navbar />
      </div>
      <main className="flex-1">
        <ProtectedRoute>
          <Suspense
            fallback={
              <div className="mx-auto max-w-[720px] px-6 py-12">
                <div className="h-80 animate-pulse rounded-[16px] border border-[var(--fb-border)] bg-[var(--fb-surface)]" />
              </div>
            }
          >
            <BookingLoader params={params} />
          </Suspense>
        </ProtectedRoute>
      </main>
      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
}
