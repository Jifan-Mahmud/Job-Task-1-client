import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminDashboardClient } from "@/components/dashboard/AdminDashboardClient";

export const metadata = {
  title: "Admin dashboard — Fieldbook",
};

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboardClient />
    </ProtectedRoute>
  );
}
