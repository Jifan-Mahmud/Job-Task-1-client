import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PlayerDashboardClient } from "@/components/dashboard/PlayerDashboardClient";

export const metadata = {
  title: "Player dashboard — Fieldbook",
};

export default function PlayerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["player"]}>
      <PlayerDashboardClient />
    </ProtectedRoute>
  );
}
