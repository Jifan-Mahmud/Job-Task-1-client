import { Suspense } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckoutSuccessClient } from "@/components/checkout/CheckoutSuccessClient";

export const metadata = {
  title: "Payment verification — Fieldbook",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <div className="no-print">
        <Navbar />
      </div>
      <main className="flex-1">
        <ProtectedRoute>
          <Suspense
            fallback={
              <div className="mx-auto max-w-[640px] px-6 py-20 text-center text-[14px] text-[var(--fb-ink-muted)]">
                Loading verification status...
              </div>
            }
          >
            <CheckoutSuccessClient />
          </Suspense>
        </ProtectedRoute>
      </main>
      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
}
