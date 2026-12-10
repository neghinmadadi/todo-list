import { Link } from "react-router";

function NotFoundPage() {

    return (
        <div>
            <h2>404: Not Found</h2>
            <p>The page you're looking for doesn't exist.</p>
            <ul>
                <li><Link to='/'>Go to the home page</Link></li>
                <li><Link to='/about'>About</Link></li>
            </ul>
        </div>
    );
}

export default NotFoundPage;