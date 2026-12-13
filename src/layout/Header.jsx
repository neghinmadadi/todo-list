import styles from "./Header.module.css";
import { useAuth } from "../contexts/AuthContext";
import Logoff from "../features/Logoff";
import Navigation from "./Navigation";

function Header() {
    const {isAuthenticated} = useAuth();

    return (
        <header>
            <div className={styles.container}>
                <h1 className={styles.title}>Todo List</h1>
                <div className={styles.navLogoff}>
                    <Navigation />
                    {isAuthenticated && <Logoff />}
                </div>
            </div>
        </header>
    )
}

export default Header;
