import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StepOneDashboardPreview } from "@/components/auth/StepOneDashboardPreview";

export default function OwnerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["owner"]}>
      <StepOneDashboardPreview
        expectedRole="owner"
        heading="Turf owner dashboard"
        description="Manage your listed turfs, review paid reservations, and approve or complete slots here."
      />
    </ProtectedRoute>
  );
}
