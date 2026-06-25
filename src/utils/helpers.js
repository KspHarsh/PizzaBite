/**
 * Utility helpers – price formatting, date formatting, constants.
 */

/** Format a number as Indian Rupee currency string. */
export const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
};

/** Format distance in km for display. */
export const formatDistance = (km) => {
    if (km == null) return '';
    return `${km.toFixed(1)} km`;
};

/** Format a Firestore Timestamp or Date object to readable string. */
export const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

/** Format a date for display as "DD MMM YYYY". */
export const formatShortDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

/** Order status progression (for timeline display). */
export const ORDER_STATUSES = [
    'Waiting Confirmation',
    'Confirmed',
    'Preparing',
    'Out for Delivery',
    'Delivered',
];

/** Cancelled status constant (not part of progression). */
export const CANCELLED_STATUS = 'Cancelled';

/** Statuses that allow user cancellation. */
export const CANCELLABLE_STATUSES = ['Waiting Confirmation', 'Confirmed'];

/** Maximum minutes after order placement that cancellation is allowed. */
export const CANCEL_WINDOW_MINUTES = 10;

/**
 * Check whether an order can be cancelled by the user.
 * @param {string} status – current order status
 * @param {object|Date} createdAt – Firestore Timestamp or Date
 * @returns {{ allowed: boolean, remainingMs: number }}
 */
export const isCancellable = (status, createdAt) => {
    if (status === CANCELLED_STATUS) return { allowed: false, remainingMs: 0 };
    if (!CANCELLABLE_STATUSES.includes(status)) return { allowed: false, remainingMs: 0 };
    if (!createdAt) return { allowed: true, remainingMs: CANCEL_WINDOW_MINUTES * 60 * 1000 };

    const created = createdAt?.toDate ? createdAt.toDate() : new Date(createdAt);
    const deadline = new Date(created.getTime() + CANCEL_WINDOW_MINUTES * 60 * 1000);
    const remainingMs = deadline.getTime() - Date.now();

    return { allowed: remainingMs > 0, remainingMs: Math.max(0, remainingMs) };
};

/** Get the index of an order status for progress tracking. */
export const getStatusIndex = (status) => {
    return ORDER_STATUSES.indexOf(status);
};

/** Generate a short display ID from a Firestore document ID. */
export const shortOrderId = (id) => {
    return id ? `#${id.substring(0, 8).toUpperCase()}` : '';
};

/** Simple email validation. */
export const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/** Phone number validation (Indian 10-digit). */
export const isValidPhone = (phone) => {
    return /^[6-9]\d{9}$/.test(phone);
};
