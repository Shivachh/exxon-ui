import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";
import { ReactNode } from "react";

interface PrivateRouteProps {
  children: ReactNode;
}

export default function PrivateRoute({ children }: PrivateRouteProps) {
  const { account } = useAuth();
  const location = useLocation();

  if (!account) {
    return (
      <Navigate
        to={`/login?sessionExpired=true&redirect=${encodeURIComponent(
          location.pathname + location.search
        )}`}
        replace
      />
    );
  }

  return <>{children}</>;
}
