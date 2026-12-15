import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// components call useAuth() instead of useContext(AuthContext) (it throws error if used outside AuthProvider)
// eslint-disable-next-line react-refresh/only-export-components -- the hook stays next to its provider, as the course structures it
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export function AuthProvider({ children }) {
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [name, setName] = useState('');

    const login = async (userEmail, password) => {
        try {
            const options = {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: userEmail, password }),
                credentials: "include",
            };

            const result = await fetch("/api/users/logon", options);
            const data = await result.json();

            if (result.status === 200 && data.email && data.csrfToken) {
                setEmail(data.email);
                setToken(data.csrfToken);
                setName(data.name);
                return { success: true };
            } else {
                return {
                success: false,
                error: "Log in failed. Check your email and password and try again.",
                };
            }
        } catch (error) {
            console.error(`Error during login: ${error.name} | ${error.message}`);
            return {
                success: false,
                error: "Couldn't reach the server. Check your connection and try again.",
            };
        }
    };

    const logout = async() => {
        // no token means the user is already logged out here, so skip the API call
        if (!token) {
            setEmail('');
            setToken('');
            setName('');

            return {
                success: true
            };
        }
        try {
            const options = {
                method: "POST",
                headers: {'X-CSRF-TOKEN': token},
                credentials: 'include',
            };

            const result = await fetch("/api/users/logoff", options);

            if (result.ok) {
                return { success: true };
            } else {
                const data = await result.json();
                return {
                    success: false,
                    error: `Logoff failed: ${data?.message}`,
                };
            }
        } catch (error) {
            console.error(`Error during logoff: ${error.name} | ${error.message}`);
            return {
                success: false,
                error: "Network error during logoff",
            };
        } finally {
            setEmail('');
            setToken('');
            setName('');
        }
    }

    const value = {
        email,
        token,
        name,
        isAuthenticated: !!token,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}