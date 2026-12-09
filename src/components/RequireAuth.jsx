import { useLocation, useNavigate } from "react-router";
import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

function RequireAuth({children}) {
    const {isAuthenticated} = useAuth();
    const currentLocation = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login', {state: {from: currentLocation}, replace: true})
        }
    }, [isAuthenticated, navigate, currentLocation]);

    return (
        isAuthenticated ? children : <p>Redirecting to login...</p>
    );
}

export default RequireAuth;

