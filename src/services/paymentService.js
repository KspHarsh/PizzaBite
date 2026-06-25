/**
 * Payment Service
 * Handles UPI QR-based payments and payment record storage.
 */
import { addDoc, collection, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

/** UPI ID for receiving payments */
export const UPI_ID = 'paytm.s1q2m98@pty';
export const MERCHANT_NAME = 'Pizza Bite Cafe';

/**
 * Generate a UPI deep link for QR code generation.
 * @param {number} amount – payable amount
 * @param {string} orderId – order reference
 * @returns {string} UPI deep link URL
 */
export const generateUPILink = (amount, orderId) => {
    const params = new URLSearchParams({
        pa: UPI_ID,
        pn: MERCHANT_NAME,
        am: amount.toFixed(2),
        cu: 'INR',
        tn: `PizzaBite Order ${orderId}`,
    });
    return `upi://pay?${params.toString()}`;
};

/**
 * Save payment record to Firestore.
 */
export const savePaymentRecord = async (paymentData) => {
    const docRef = await addDoc(collection(db, 'payments'), {
        ...paymentData,
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

/**
 * Update payment status on an order (admin verification action).
 * @param {string} orderId
 * @param {string} paymentStatus – 'Confirmed' | 'Rejected'
 */
export const updatePaymentStatus = async (orderId, paymentStatus) => {
    await updateDoc(doc(db, 'orders', orderId), {
        paymentStatus,
        updatedAt: serverTimestamp(),
    });
};
