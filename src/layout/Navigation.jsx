import { NavLink } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import styles from "./Navigation.module.css";

function Navigation() {
    const {isAuthenticated} = useAuth();

    function showAuthLinks() {
        return (
            <>
                <li>
                    <NavLink to='/todos' className={styles.link}>Todos</NavLink>
                </li>
                <li>
                    <NavLink to='/profile' className={styles.link}>Profile</NavLink>
                </li>
            </>
        )
    }

    function showUnAuthLinks() {
        return (
            <li>
                <NavLink to='/login' className={styles.link}>Login</NavLink>
            </li>
        )        
    }

    return (
        <nav>
            <ul className={styles.navList}>
                <li>
                    <NavLink to='/about' className={styles.link}>About</NavLink>
                </li>

                {isAuthenticated ?  showAuthLinks() : showUnAuthLinks()}
            </ul>
        </nav>
    )
}

export default Navigation;


