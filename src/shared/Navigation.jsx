import { NavLink } from "react-router";
import { useAuth } from "../contexts/AuthContext";

function navLinkStyle({isActive}) {
    return ( isActive 
        ? {fontWeight: 'bold', textDecoration: 'underline'} 
        : {fontWeight: 'normal', textDecoration: 'none'}
    );
}


function Navigation() {
    const {isAuthenticated} = useAuth();

    function showAuthLinks() {
        return (
            <>
                <li>
                    <NavLink to='/todos' style={navLinkStyle}>Todos</NavLink>
                </li>
                <li>
                    <NavLink to='/profile' style={navLinkStyle}>Profile</NavLink>
                </li>
            </>
        )
    }

    function showUnAuthLinks() {
        return (
            <li>
                <NavLink to='/login' style={navLinkStyle}>Login</NavLink>
            </li>
        )        
    }

    return (
        <nav>
            <ul style={{listStyle: 'none', display: 'flex', gap: '1rem', padding: 0}}>
                <li>
                    <NavLink to='/about' style={navLinkStyle}>About</NavLink>
                </li>

                {isAuthenticated ?  showAuthLinks() : showUnAuthLinks()}
            </ul>
        </nav>
    )
}

export default Navigation;