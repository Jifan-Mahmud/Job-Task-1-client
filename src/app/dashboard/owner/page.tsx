import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OwnerDashboardClient } from "@/components/dashboard/OwnerDashboardClient";

export const metadata = {
  title: "Owner dashboard — Fieldbook",
};

export default function OwnerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["owner"]}>
      <OwnerDashboardClient />
    </ProtectedRoute>
  );
}
