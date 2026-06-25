/**
 * Checkout Page – Delivery/pickup selection, GPS location, address form, UPI QR payment, order placement.
 */
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCreditCard, FiDollarSign, FiCheckCircle, FiMapPin, FiAlertCircle } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { createOrder } from '../services/orderService';
import { savePaymentRecord, generateUPILink, MERCHANT_NAME } from '../services/paymentService';
import {
    getCurrentPosition,
    calculateDeliveryCharge,
    haversineDistance,
    CAFE_LOCATION,
    FREE_DELIVERY_THRESHOLD,
} from '../services/deliveryService';
import { formatPrice, formatDistance } from '../utils/helpers';
import toast from 'react-hot-toast';
import '../styles/auth.css';

const Checkout = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const {
        items, subtotal, tax, deliveryCharge, total, orderType, setOrderType, clearCart,
        customerLocation, deliveryInfo, locationError,
        setCustomerLocation, clearLocation, setLocationError,
    } = useCart();

    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [loading, setLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [guestInfo, setGuestInfo] = useState({ name: '', email: '', phone: '' });
    const [customerPhone, setCustomerPhone] = useState('');
    const [address, setAddress] = useState({
        line1: '', line2: '', city: '', pincode: '',
    });
    const [paymentConfirmed, setPaymentConfirmed] = useState(false);
    const submittingRef = useRef(false);

    // Redirect if cart is empty
    if (items.length === 0) {
        navigate('/cart');
        return null;
    }

    // ── GPS Location on mount (delivery mode) ──
    useEffect(() => {
        if (orderType === 'delivery' && !customerLocation && !locationError) {
            fetchLocation();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderType]);

    const fetchLocation = async () => {
        setLocationLoading(true);
        setLocationError(null);
        try {
            const pos = await getCurrentPosition();
            setCustomerLocation(pos.lat, pos.lng);
        } catch (err) {
            setLocationError(err.message);
            toast.error(err.message);
        } finally {
            setLocationLoading(false);
        }
    };

    // When switching to pickup, clear location
    const handleSetOrderType = (type) => {
        setOrderType(type);
        if (type === 'pickup') {
            clearLocation();
        }
    };

    const handleGuestChange = (e) => {
        setGuestInfo({ ...guestInfo, [e.target.name]: e.target.value });
    };

    const handleAddressChange = (e) => {
        setAddress({ ...address, [e.target.name]: e.target.value });
    };

    const handlePlaceOrder = async () => {
        if (submittingRef.current) return;

        // Validation
        if (!isAuthenticated) {
            if (!guestInfo.name || !guestInfo.email || !guestInfo.phone) {
                toast.error('Please fill in your contact details');
                return;
            }
        } else if (!customerPhone) {
            toast.error('Please enter your phone number');
            return;
        }

        if (orderType === 'delivery' && !address.line1) {
            toast.error('Please enter your delivery address');
            return;
        }

        // Delivery validation — must have location
        if (orderType === 'delivery') {
            if (!customerLocation) {
                toast.error('Location is required for delivery. Please enable GPS.');
                return;
            }
            if (deliveryInfo?.isOutOfRange) {
                toast.error('We do not deliver to your location.');
                return;
            }
        }

        // UPI payment: checkbox must be ticked
        if (paymentMethod === 'online' && !paymentConfirmed) {
            toast.error('Please confirm payment before placing order.');
            return;
        }

        submittingRef.current = true;
        setLoading(true);

        try {
            // ── Recalculate delivery charge at final checkout ──
            let finalDeliveryCharge = 0;
            let finalDistance = 0;
            let finalRoundedKm = 0;
            let finalLocationData = null;

            if (orderType === 'delivery' && customerLocation) {
                const dist = haversineDistance(
                    CAFE_LOCATION.lat, CAFE_LOCATION.lng,
                    customerLocation.lat, customerLocation.lng
                );
                const freshCalc = calculateDeliveryCharge(dist, subtotal);

                if (freshCalc.isOutOfRange) {
                    toast.error('We do not deliver to your location.');
                    setLoading(false);
                    submittingRef.current = false;
                    return;
                }

                finalDeliveryCharge = freshCalc.deliveryCharge;
                finalDistance = freshCalc.distanceKm;
                finalRoundedKm = freshCalc.roundedKm;
                finalLocationData = { lat: customerLocation.lat, lng: customerLocation.lng };
            }

            const finalTotal = Math.round((subtotal + tax + finalDeliveryCharge) * 100) / 100;

            const orderData = {
                userId: user?.uid || 'guest',
                items: items.map((i) => ({
                    id: i.id,
                    name: i.name,
                    price: i.price,
                    quantity: i.quantity,
                    image: i.image || '',
                })),
                subtotal,
                tax,
                deliveryCharge: finalDeliveryCharge,
                distance: finalDistance,
                distanceRoundedKm: finalRoundedKm,
                total: finalTotal,
                orderType,
                paymentMethod: paymentMethod === 'online' ? 'UPI_QR' : 'cod',
                paymentStatus: paymentMethod === 'online' ? 'Pending Verification' : 'Pending',
                customerInfo: isAuthenticated
                    ? { name: user.displayName, email: user.email, phone: customerPhone }
                    : guestInfo,
                address: orderType === 'delivery' ? address : null,
                customerLocation: finalLocationData,
            };

            const orderId = await createOrder(orderData);

            // Save payment record
            try {
                await savePaymentRecord({
                    orderId,
                    amount: finalTotal,
                    method: paymentMethod === 'online' ? 'UPI_QR' : 'cod',
                    status: paymentMethod === 'online' ? 'Pending Verification' : 'Pending',
                    transactionId: null,
                });
            } catch (payErr) {
                console.warn('Payment record save failed (non-critical):', payErr);
            }

            clearCart();
            toast.success('Order placed successfully!');
            navigate(`/order-confirmation/${orderId}`);
        } catch (err) {
            console.error('Order placement error:', err);
            toast.error(`Failed to place order: ${err.message}`);
        } finally {
            setLoading(false);
            submittingRef.current = false;
        }
    };

    const upiLink = generateUPILink(total, 'ORDER');

    // Can the user place order?
    const isDeliveryBlocked = orderType === 'delivery' && (
        !customerLocation || deliveryInfo?.isOutOfRange || locationLoading
    );

    return (
        <div className="checkout-page">
            <div className="container">
                <h1 style={{ marginBottom: 'var(--space-xl)', color: 'var(--primary-dark)' }}>Checkout</h1>

                <div className="checkout-layout">
                    <div>
                        {/* Order Type */}
                        <div className="checkout-section">
                            <h2>Order Type</h2>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button
                                    className={`category-btn ${orderType === 'delivery' ? 'active' : ''}`}
                                    onClick={() => handleSetOrderType('delivery')}
                                >
                                    🚗 Delivery
                                </button>
                                <button
                                    className={`category-btn ${orderType === 'pickup' ? 'active' : ''}`}
                                    onClick={() => handleSetOrderType('pickup')}
                                >
                                    🏪 Pickup
                                </button>
                            </div>
                        </div>

                        {/* Location Status (delivery only) */}
                        {orderType === 'delivery' && (
                            <div className="checkout-section">
                                <h2>📍 Your Location</h2>

                                {locationLoading && (
                                    <div className="location-status location-loading">
                                        <div className="spinner-small" />
                                        <span>Getting your location...</span>
                                    </div>
                                )}

                                {locationError && (
                                    <div className="location-status location-error">
                                        <FiAlertCircle />
                                        <div>
                                            <p>{locationError}</p>
                                            <button className="btn btn-sm btn-secondary" onClick={fetchLocation} style={{ marginTop: '0.5rem' }}>
                                                Retry
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {customerLocation && deliveryInfo && !deliveryInfo.isOutOfRange && (
                                    <div className="location-status location-success">
                                        <FiMapPin />
                                        <div>
                                            <p>Location detected — <strong>{formatDistance(deliveryInfo.distanceKm)}</strong> from our cafe</p>
                                            {deliveryInfo.isFree ? (
                                                <span className="free-delivery-badge">🎉 FREE Delivery</span>
                                            ) : (
                                                <span className="delivery-charge-info">Delivery charge: {formatPrice(deliveryInfo.deliveryCharge)} ({deliveryInfo.roundedKm} km × ₹20)</span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {customerLocation && deliveryInfo?.isOutOfRange && (
                                    <div className="location-status out-of-range-error">
                                        <FiAlertCircle />
                                        <div>
                                            <p><strong>We do not deliver to your location.</strong></p>
                                            <p style={{ fontSize: '0.85rem' }}>Your location is {formatDistance(deliveryInfo.distanceKm)} away. Maximum delivery radius is 15 km.</p>
                                            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>You can switch to <strong>Pickup</strong> instead.</p>
                                        </div>
                                    </div>
                                )}

                                {subtotal < FREE_DELIVERY_THRESHOLD && customerLocation && deliveryInfo && !deliveryInfo.isOutOfRange && !deliveryInfo.isFree && (
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                        💡 Add {formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery!
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Delivery Details / Contact Details */}
                        <div className="checkout-section">
                            <h2>{orderType === 'delivery' ? 'Delivery Details' : 'Contact Details'}</h2>

                            {!isAuthenticated && (
                                <div className="guest-form-notice" style={{ marginBottom: 'var(--space-md)' }}>
                                    Ordering as guest. <a href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</a> for faster checkout.
                                </div>
                            )}

                            {/* Guest: Name & Email */}
                            {!isAuthenticated && (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Full Name *</label>
                                        <input className="form-input" name="name" value={guestInfo.name} onChange={handleGuestChange} placeholder="John Doe" required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email *</label>
                                        <input className="form-input" name="email" type="email" value={guestInfo.email} onChange={handleGuestChange} placeholder="you@example.com" required />
                                    </div>
                                </>
                            )}

                            {/* Logged in user greeting */}
                            {isAuthenticated && (
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
                                    Ordering as <strong>{user.displayName}</strong> ({user.email})
                                </p>
                            )}

                            {/* Phone — always visible */}
                            <div className="form-group">
                                <label className="form-label">Phone Number *</label>
                                {isAuthenticated ? (
                                    <input className="form-input" type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="9876543210" required />
                                ) : (
                                    <input className="form-input" name="phone" type="tel" value={guestInfo.phone} onChange={handleGuestChange} placeholder="9876543210" required />
                                )}
                            </div>

                            {/* Address fields — only for delivery */}
                            {orderType === 'delivery' && (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Address Line 1 *</label>
                                        <input className="form-input" name="line1" value={address.line1} onChange={handleAddressChange} placeholder="House/Flat No., Street" required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Address Line 2</label>
                                        <input className="form-input" name="line2" value={address.line2} onChange={handleAddressChange} placeholder="Landmark, Area" />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div className="form-group">
                                            <label className="form-label">City</label>
                                            <input className="form-input" name="city" value={address.city} onChange={handleAddressChange} placeholder="City" />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Pincode</label>
                                            <input className="form-input" name="pincode" value={address.pincode} onChange={handleAddressChange} placeholder="400001" />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Payment Method */}
                        <div className="checkout-section">
                            <h2>Payment Method</h2>
                            <div className="payment-options">
                                <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                                    <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => { setPaymentMethod('cod'); setPaymentConfirmed(false); }} />
                                    <FiDollarSign />
                                    <div>
                                        <strong>Cash on Delivery</strong>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pay when your order arrives</p>
                                    </div>
                                </label>
                                <label className={`payment-option ${paymentMethod === 'online' ? 'selected' : ''}`}>
                                    <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={() => { setPaymentMethod('online'); setPaymentConfirmed(false); }} />
                                    <FiCreditCard />
                                    <div>
                                        <strong>Pay via UPI</strong>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Scan QR &amp; pay with any UPI app</p>
                                    </div>
                                </label>
                            </div>

                            {/* UPI QR Section */}
                            {paymentMethod === 'online' && (
                                <div className="upi-qr-section animate-fade-in-up">
                                    <div className="upi-qr-header">
                                        <h3>{MERCHANT_NAME}</h3>
                                        <p className="upi-qr-amount">Pay {formatPrice(total)}</p>
                                    </div>

                                    <div className="upi-qr-code">
                                        <QRCodeSVG
                                            value={upiLink}
                                            size={200}
                                            level="H"
                                            includeMargin
                                            bgColor="#ffffff"
                                            fgColor="#1a1a2e"
                                        />
                                    </div>

                                    <p className="upi-qr-instruction">
                                        📱 Scan this QR code with any UPI app (GPay, PhonePe, Paytm, etc.)
                                    </p>
                                    <p className="upi-qr-warning">
                                        Please pay the exact amount shown above.
                                    </p>

                                    {/* Payment Confirmation Checkbox */}
                                    <label className="upi-confirm-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={paymentConfirmed}
                                            onChange={(e) => setPaymentConfirmed(e.target.checked)}
                                        />
                                        <FiCheckCircle className={paymentConfirmed ? 'checked' : ''} />
                                        <span>I have completed the payment</span>
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="cart-summary">
                        <h2>Order Summary</h2>

                        {items.map((item) => (
                            <div key={item.id} className="summary-row">
                                <span>{item.name} × {item.quantity}</span>
                                <span>{formatPrice(item.price * item.quantity)}</span>
                            </div>
                        ))}

                        <div className="summary-row" style={{ borderTop: '1px solid var(--border-light)', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        {orderType === 'delivery' && (
                            <>
                                {deliveryInfo && (
                                    <div className="summary-row" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        <span>Distance</span>
                                        <span>{formatDistance(deliveryInfo.distanceKm)}</span>
                                    </div>
                                )}
                                <div className="summary-row">
                                    <span>Delivery</span>
                                    <span>
                                        {deliveryInfo?.isFree ? (
                                            <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
                                        ) : deliveryInfo?.isOutOfRange ? (
                                            <span style={{ color: 'var(--error)', fontWeight: 600 }}>Out of range</span>
                                        ) : customerLocation ? (
                                            formatPrice(deliveryCharge)
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Awaiting location</span>
                                        )}
                                    </span>
                                </div>
                            </>
                        )}

                        <div className="summary-row total">
                            <span>Total</span>
                            <span>{formatPrice(total)}</span>
                        </div>

                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handlePlaceOrder}
                            disabled={loading || isDeliveryBlocked || (paymentMethod === 'online' && !paymentConfirmed)}
                        >
                            {loading
                                ? 'Processing...'
                                : isDeliveryBlocked
                                    ? locationLoading
                                        ? '📍 Getting location...'
                                        : deliveryInfo?.isOutOfRange
                                            ? '❌ Out of delivery range'
                                            : '📍 Location required'
                                    : paymentMethod === 'online'
                                        ? paymentConfirmed
                                            ? 'Place Order'
                                            : '☐ Confirm payment first'
                                        : 'Place Order'}
                        </button>

                        {paymentMethod === 'online' && !paymentConfirmed && !isDeliveryBlocked && (
                            <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Please scan QR, pay, and tick the checkbox above
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
