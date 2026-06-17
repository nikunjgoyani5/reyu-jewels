import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { type RootState } from "../redux/store";
import { checkIsAdmin } from "../utils/constants/authUtils";


const ProtectedUserRoute = () => {
    const { user, token } = useSelector((store: RootState) => store.auth);

    // if (!token || !user) {
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // Allow both USER and CLIENT roles, but not ADMIN
    if (checkIsAdmin(user.role)) {
        return <Navigate to="/admin/dashboard" replace />;
    }


    return <Outlet />;
};

export default ProtectedUserRoute;
