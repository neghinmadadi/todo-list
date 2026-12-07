import { useAuth } from "../contexts/AuthContext";

function Logoff() { 
    const {logout} = useAuth();

    async function handleLogout() {
        
        const result = await logout();
        
        if (!result.success) {
            console.error(result.error);
        }
    }

    return (
        <button
            type="button"
            onClick={handleLogout}
        >
            Log Off
        </button>
    )
}

export default Logoff;