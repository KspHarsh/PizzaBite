/**
 * CartContext – Manages cart state with localStorage persistence.
 * Provides add, remove, update quantity, clear, and auto price calculation.
 * Delivery charge is calculated dynamically based on GPS distance.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    CAFE_LOCATION,
    haversineDistance,
    calculateDeliveryCharge,
} from '../services/deliveryService';

const CartContext = createContext(null);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within CartProvider');
    return context;
};

const CART_STORAGE_KEY = 'pizzabite_cart';
const TAX_RATE = 0; // 0% – no tax

/**
 * Load cart from localStorage.
 */
const loadCart = () => {
    try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
};

export const CartProvider = ({ children }) => {
    const [items, setItems] = useState(loadCart);
    const [orderType, setOrderType] = useState('delivery'); // 'delivery' | 'pickup'

    // ── Location & Delivery State ──
    const [customerLocation, setCustomerLocationState] = useState(null); // { lat, lng }
    const [deliveryInfo, setDeliveryInfo] = useState(null); // result from calculateDeliveryCharge
    const [locationError, setLocationError] = useState(null);

    // Persist cart to localStorage on change
    useEffect(() => {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }, [items]);

    /** Add an item to cart (or increment if already present). */
    const addItem = useCallback((menuItem) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.id === menuItem.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [...prev, { ...menuItem, quantity: 1 }];
        });
    }, []);

    /** Remove an item entirely from cart. */
    const removeItem = useCallback((itemId) => {
        setItems((prev) => prev.filter((i) => i.id !== itemId));
    }, []);

    /** Update quantity for an item. Removes if quantity drops to 0. */
    const updateQuantity = useCallback((itemId, quantity) => {
        if (quantity <= 0) {
            setItems((prev) => prev.filter((i) => i.id !== itemId));
            return;
        }
        setItems((prev) =>
            prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
        );
    }, []);

    /** Clear all items from cart. */
    const clearCart = useCallback(() => {
        setItems([]);
        localStorage.removeItem(CART_STORAGE_KEY);
    }, []);

    /**
     * Set customer location and compute delivery charge.
     */
    const setCustomerLocation = useCallback((lat, lng) => {
        setCustomerLocationState({ lat, lng });
        setLocationError(null);
    }, []);

    /** Clear location and delivery info. */
    const clearLocation = useCallback(() => {
        setCustomerLocationState(null);
        setDeliveryInfo(null);
        setLocationError(null);
    }, []);

    // ── Auto Price Calculation ──
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;

    // Recalculate delivery info whenever subtotal or location changes
    useEffect(() => {
        if (orderType !== 'delivery' || !customerLocation) {
            setDeliveryInfo(null);
            return;
        }
        const distanceKm = haversineDistance(
            CAFE_LOCATION.lat,
            CAFE_LOCATION.lng,
            customerLocation.lat,
            customerLocation.lng
        );
        const info = calculateDeliveryCharge(distanceKm, subtotal);
        setDeliveryInfo(info);
    }, [customerLocation, subtotal, orderType]);

    // Delivery charge: from deliveryInfo if delivery mode + location available, else 0
    const deliveryCharge =
        orderType === 'delivery' && deliveryInfo && !deliveryInfo.isOutOfRange
            ? deliveryInfo.deliveryCharge
            : 0;

    const total = Math.round((subtotal + tax + deliveryCharge) * 100) / 100;

    const value = {
        items,
        itemCount,
        subtotal,
        tax,
        deliveryCharge,
        total,
        orderType,
        setOrderType,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        // Delivery / location
        customerLocation,
        deliveryInfo,
        locationError,
        setCustomerLocation,
        clearLocation,
        setLocationError,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
