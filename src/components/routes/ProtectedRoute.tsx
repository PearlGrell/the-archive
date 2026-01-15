import useUserStore from "@/stores/user.store";
import { Navigate, Outlet } from "react-router-dom";

export const ProtectedRoute  = () => {
    const { user, bootstrapped } = useUserStore();
    if (!bootstrapped) return null;

  if (!user) {
        return <Navigate to="/login" replace />;
    }
    return <Outlet />;
};