import { createContext, useContext } from "react";

// create authentication context
const AuthContext = createContext(null);

// create custom hook using the context
export function useAuth() {
    const context = useContext(AuthContext);
    // error check
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}