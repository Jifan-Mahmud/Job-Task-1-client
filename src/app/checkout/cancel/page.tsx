import { Suspense } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckoutCancelClient } from "@/components/checkout/CheckoutCancelClient";

export const metadata = {
  title: "Payment cancelled — Fieldbook",
};

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <Navbar />
      <main className="flex-1">
        <ProtectedRoute>
          <Suspense
            fallback={
              <div className="mx-auto max-w-[540px] px-6 py-20 text-center text-[14px] text-[var(--fb-ink-muted)]">
                Loading...
              </div>
            }
          >
            <CheckoutCancelClient />
          </Suspense>
        </ProtectedRoute>
      </main>
      <Footer />
    </div>
  );
}
