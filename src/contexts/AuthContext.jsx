/**
 * AuthContext – Provides authentication state across the app.
 * Tracks current user, loading state, admin role, and auth actions.
 */
import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase';
import { getUserProfile, registerUser, loginUser, logoutUser } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const isAdmin = userProfile?.role === 'admin';
    const isAuthenticated = !!user;

    useEffect(() => {
        // Skip auth listener if Firebase isn't configured
        if (!auth || !isFirebaseConfigured) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                // Fetch Firestore profile for role info
                try {
                    const profile = await getUserProfile(firebaseUser.uid);
                    setUserProfile(profile);
                } catch (err) {
                    console.error('Failed to fetch user profile:', err);
                    setUserProfile(null);
                }
            } else {
                setUser(null);
                setUserProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const register = async (email, password, name, phone) => {
        const newUser = await registerUser(email, password, name, phone);
        const profile = await getUserProfile(newUser.uid);
        setUserProfile(profile);
        return newUser;
    };

    const login = async (email, password) => {
        const loggedUser = await loginUser(email, password);
        const profile = await getUserProfile(loggedUser.uid);
        setUserProfile(profile);
        return loggedUser;
    };

    const logout = async () => {
        await logoutUser();
        setUser(null);
        setUserProfile(null);
    };

    const value = {
        user,
        userProfile,
        loading,
        isAdmin,
        isAuthenticated,
        register,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
