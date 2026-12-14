import { Link } from "react-router";
import styles from "./NotFoundPage.module.css";

function NotFoundPage() {

    return (
        <div>
            <h2>404: Not Found</h2>
            <p>The page you're looking for doesn't exist.</p>
            <ul className={styles.links}>
                <li><Link to='/'>Go to the home page</Link></li>
                <li><Link to='/about'>About</Link></li>
            </ul>
        </div>
    );
}

export default NotFoundPage;