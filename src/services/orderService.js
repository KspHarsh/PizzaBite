/**
 * Order Service
 * Handles order creation, retrieval, and status updates in Firestore.
 */
import {
    collection,
    doc,
    addDoc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    where,
    orderBy,
    onSnapshot,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { sendNewOrderNotification } from './notificationService';

/**
 * Create a new order in Firestore.
 * Returns the generated order ID.
 */
export const createOrder = async (orderData) => {
    const docRef = await addDoc(collection(db, 'orders'), {
        ...orderData,
        status: 'Waiting Confirmation',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    // Send push notification to all admin devices (don't await, let it run in background)
    sendNewOrderNotification(docRef.id, orderData).catch((err) =>
        console.warn('Push notification failed (non-blocking):', err.message)
    );

    return docRef.id;
};

/**
 * Get a single order by ID.
 */
export const getOrder = async (orderId) => {
    const docSnap = await getDoc(doc(db, 'orders', orderId));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
};

/**
 * Get all orders for a specific user.
 */
export const getUserOrders = async (userId) => {
    try {
        const q = query(
            collection(db, 'orders'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (err) {
        // Fallback if composite index is not created yet
        console.warn('Compound query failed, using simple query:', err.message);
        const q = query(
            collection(db, 'orders'),
            where('userId', '==', userId)
        );
        const snapshot = await getDocs(q);
        const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        // Sort client-side
        return orders.sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(0);
            const dateB = b.createdAt?.toDate?.() || new Date(0);
            return dateB - dateA;
        });
    }
};

/**
 * Get all orders (admin use).
 */
export const getAllOrders = async () => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/**
 * Update order status (admin action).
 */
export const updateOrderStatus = async (orderId, status) => {
    await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
    });
};

/**
 * Cancel an order. Sets status, paymentStatus, cancelledAt, and cancelledBy.
 * Firestore rules enforce the 10-minute window and status check server-side.
 * @param {string} orderId
 * @param {'User'|'Admin'} cancelledBy – who initiated the cancellation
 */
export const cancelOrder = async (orderId, cancelledBy = 'User') => {
    await updateDoc(doc(db, 'orders', orderId), {
        status: 'Cancelled',
        paymentStatus: 'Cancelled',
        cancelledAt: serverTimestamp(),
        cancelledBy,
        updatedAt: serverTimestamp(),
    });
};

/**
 * Listen to real-time order updates (for order tracking).
 * Returns an unsubscribe function.
 */
export const subscribeToOrder = (orderId, callback) => {
    return onSnapshot(doc(db, 'orders', orderId), (docSnap) => {
        if (docSnap.exists()) {
            callback({ id: docSnap.id, ...docSnap.data() });
        }
    });
};

/**
 * Listen to all orders in real-time (admin dashboard).
 * Returns an unsubscribe function.
 */
export const subscribeToAllOrders = (callback) => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        callback(orders);
    });
};
