/**
 * Authentication Service
 * Handles user registration, login, logout, and profile management.
 */
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

/**
 * Register a new user with email and password.
 * Creates a Firestore user document with role "customer".
 */
export const registerUser = async (email, password, name, phone = '') => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name
    await updateProfile(user, { displayName: name });

    // Create Firestore user document
    await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email,
        phone,
        role: 'customer',
        createdAt: serverTimestamp(),
    });

    return user;
};

/**
 * Login with email and password.
 */
export const loginUser = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
};

/**
 * Logout the current user.
 */
export const logoutUser = async () => {
    await signOut(auth);
};

/**
 * Send a password reset email.
 */
export const resetPassword = async (email) => {
    await sendPasswordResetEmail(auth, email);
};

/**
 * Fetch user profile from Firestore.
 * Returns the user document data including role.
 */
export const getUserProfile = async (uid) => {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
        return userDoc.data();
    }
    return null;
};
