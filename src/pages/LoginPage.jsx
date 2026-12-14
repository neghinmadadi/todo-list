import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import styles from "./LoginPage.module.css";


function LoginPage() {

    // controlled form inputs
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    // to display login failure
    const [authError, setAuthError] = useState('');
    // to show loading state during login
    const [isLoggingOn, setIsLoggingOn] = useState(false);

    const {isAuthenticated, login} = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Get intended destination from location state, default to /todos
    const from = location.state?.from?.pathname || '/todos';

    // redirect to the intended destination if authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigate(from, {replace: true});
        }
    }, [isAuthenticated, from, navigate]);

    async function handleSubmit(event) {
        event.preventDefault();
        setIsLoggingOn(true);
        setAuthError('');

        try {
            const result = await login(email, password);
            
            if (!result.success) {
                setAuthError(result.error);
            }
        } finally {
            setIsLoggingOn(false);
        }
    }


    return (
        <div className={styles.page}>
            <h2>Log in</h2>
            <form className={styles.form} onSubmit={handleSubmit}>
                
                {/* display authentication error if exists */}
                {authError && <div role='alert' className={styles.error}>{authError}</div>}

                <div className={styles.field}>
                    <label htmlFor='userEmail'>Email</label>
                    <input 
                        type='email'
                        id='userEmail'
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        maxLength={254}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor='userPassword'>Password</label>
                    <input 
                        type='password'
                        id='userPassword'
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        maxLength={128}
                    />
                </div>

                <button 
                    type='submit'
                    disabled={isLoggingOn}
                >
                    {isLoggingOn ? 'Logging in...' : 'Log In'}
                </button>
            </form>
        </div>
    )
}

export default LoginPage;

