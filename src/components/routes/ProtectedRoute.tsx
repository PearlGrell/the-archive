import useUserStore from "@/stores/user.store";
import { Navigate, Outlet } from "react-router-dom";

export const ProtectedRoute  = () => {
    const { user } = useUserStore();
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return <Outlet />;
};