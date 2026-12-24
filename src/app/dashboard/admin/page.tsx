import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StepOneDashboardPreview } from "@/components/auth/StepOneDashboardPreview";

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <StepOneDashboardPreview
        expectedRole="admin"
        heading="Admin dashboard"
        description="Manage users, roles, account blocks, venues, and all Stripe payment records here."
      />
    </ProtectedRoute>
  );
}
