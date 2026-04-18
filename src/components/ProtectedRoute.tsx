import { Navigate } from "react-router-dom";
import { getStoredUserId } from "../lib/api";

type Props = {
  children: React.ReactNode;
};

export default function ProtectedRoute({ children }: Props) {
  const userId = getStoredUserId();

  if (!userId) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
