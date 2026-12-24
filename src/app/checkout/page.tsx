import { Suspense } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata = {
  title: "Checkout — Fieldbook",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--fb-bg)] text-[var(--fb-ink)]">
      <Navbar />
      <main className="flex-1">
        <ProtectedRoute>
          <Suspense
            fallback={
              <div className="mx-auto max-w-[960px] px-6 py-12 lg:px-8">
                <div className="h-72 animate-pulse rounded-[16px] bg-[var(--fb-surface)] border border-[var(--fb-border)]" />
              </div>
            }
          >
            <CheckoutClient />
          </Suspense>
        </ProtectedRoute>
      </main>
      <Footer />
    </div>
  );
}
