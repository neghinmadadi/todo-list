import { useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import styles from "./Logoff.module.css";


function Logoff() { 
    const {logout} = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        
        const result = await logout();
        
        if (result.success) {
            navigate('/login')
        } else {
            console.error(result.error);
        }
    }

    return (
        <button
            type="button"
            className={styles.button}
            onClick={handleLogout}
        >
            Log Off
        </button>
    )
}

export default Logoff;