import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { type RootState } from "../redux/store";
import { checkIsAdmin } from "../utils/constants/authUtils";

const ProtectedAdminRoute = () => {
    const { user, token } = useSelector((store: RootState) => store.auth);

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (!checkIsAdmin(user.role)) {
        // Redirect non-admin users to their home/dashboard page
        return <Navigate to="/user/dashboard" replace />;
    }

    return <Outlet />;
};

export default ProtectedAdminRoute;
