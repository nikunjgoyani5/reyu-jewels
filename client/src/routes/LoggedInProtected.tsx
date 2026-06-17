import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { type RootState } from "../redux/store";
import { checkIsAdmin } from "../utils/constants/authUtils";

const LoggedInProtected = () => {
    const { user, token } = useSelector((store: RootState) => store.auth);

    if (token && user) {
        // If already logged in, redirect to their respective dashboard
        const isAdmin = checkIsAdmin(user.role);
        return <Navigate to={isAdmin ? "/admin/dashboard" : "/user/dashboard"} replace />;
    }

    return <Outlet />;
};

export default LoggedInProtected;