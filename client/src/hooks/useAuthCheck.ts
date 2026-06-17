import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { type RootState } from "../redux/store";
import { resetAuthState } from "../redux/auth/authSlice";

/**
 * Hook to check token expiration and clear state if invalid/expired.
 */
const useAuthCheck = () => {
    const dispatch = useDispatch();
    const { token } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        if (!token) return;

        try {
            // JWT is base64 encoded: header.payload.signature
            const parts = token.split(".");
            if (parts.length !== 3) {
                throw new Error("Invalid token format");
            }
            
            const payloadBase64 = parts[1];
            // Decode base64 (handling URL-safe characters)
            const normalizedBase64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
            const decodedPayload = JSON.parse(atob(normalizedBase64));
            
            if (decodedPayload.exp) {
                const expirationTime = decodedPayload.exp * 1000; // convert to ms
                const currentTime = Date.now();

                if (currentTime >= expirationTime) {
                    console.warn("Token expired. Clearing auth state.");
                    dispatch(resetAuthState());
                    toast.error("Session expired. Please log in again.");
                } else {
                    // Set a timer to logout when it expires
                    const delay = expirationTime - currentTime;
                    const timeout = setTimeout(() => {
                        console.warn("Token just expired. Clearing auth state.");
                        dispatch(resetAuthState());
                        toast.error("Session expired. Please log in again.");
                    }, delay);

                    return () => clearTimeout(timeout);
                }
            }
        } catch (error) {
            console.error("Failed to validate token:", error);
            dispatch(resetAuthState());
        }
    }, [token, dispatch]);
};

export default useAuthCheck;
