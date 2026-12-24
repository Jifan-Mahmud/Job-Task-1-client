import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StepOneDashboardPreview } from "@/components/auth/StepOneDashboardPreview";

export default function PlayerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["player"]}>
      <StepOneDashboardPreview
        expectedRole="player"
        heading="Player dashboard"
        description="Your bookings, Stripe payment receipts, and upcoming kickoff times will appear here."
      />
    </ProtectedRoute>
  );
}
