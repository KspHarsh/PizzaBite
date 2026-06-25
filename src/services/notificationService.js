/**
 * Notification Service (Web) – Sends push notifications to admin mobile devices.
 *
 * Reads admin Expo push tokens from Firestore and calls the Expo Push API.
 * This allows web-originated orders to also trigger admin push notifications.
 */
import { getDocs, collection, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Send push notification to ALL admin devices when a new order is placed.
 * Uses Expo Push API (https://exp.host/--/api/v2/push/send).
 *
 * This runs fire-and-forget — order creation is not blocked by notification delivery.
 *
 * @param {string} orderId – The Firestore order document ID
 * @param {object} orderData – The order data (total, orderType, etc.)
 */
export const sendNewOrderNotification = async (orderId, orderData) => {
    try {
        // Fetch all admin push tokens from Firestore
        const snapshot = await getDocs(collection(db, 'adminPushTokens'));
        if (snapshot.empty) {
            console.log('No admin tokens found, skipping push notification');
            return;
        }

        const tokens = [];
        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            if (data.token) {
                tokens.push(data.token);
            }
        });

        if (tokens.length === 0) return;

        // Build notification messages for each token
        const shortId = orderId.slice(-6).toUpperCase();
        const total = orderData.total || 0;
        const orderType = orderData.orderType || 'Pickup';

        const messages = tokens.map((token) => ({
            to: token,
            sound: 'default',
            title: '🍕 New Order Received!',
            body: `Order #${shortId} — ₹${total} (${orderType})`,
            data: {
                orderId,
                screen: 'AdminOrders',
            },
            priority: 'high',
            channelId: 'new-orders',
        }));

        // Send via Expo Push API
        let response;
        try {
            response = await fetch('https://exp.host/--/api/v2/push/send', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(messages),
            });
            const result = await response.json();
            console.log("Push notification response:", result);
        } catch (fetchError) {
            console.warn("Standard fetch failed, trying no-cors fallback:", fetchError);
            // Fallback: no-cors mode (cannot read response, content-type limited)
            // Expo technically requires application/json, but might accept text/plain if body is valid JSON.
            // This is a "Hail Mary" attempt.
            await fetch('https://exp.host/--/api/v2/push/send', {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'text/plain',
                },
                body: JSON.stringify(messages),
            });
            console.log("Sent via fallback mode (no-cors)");
        }
    } catch (error) {
        // Non-blocking — don't let notification failure break the order flow
        console.error('Failed to send push notification:', error);
    }
};

