/**
 * Cart Page – View cart items, adjust quantities, proceed to checkout.
 */
import { useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { GiPizzaSlice } from 'react-icons/gi';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/helpers';
import { FREE_DELIVERY_THRESHOLD } from '../services/deliveryService';
import '../styles/cart.css';

const Cart = () => {
    const navigate = useNavigate();
    const {
        items, itemCount, subtotal, tax, deliveryCharge, total,
        updateQuantity, removeItem, orderType, setOrderType,
        customerLocation, deliveryInfo,
    } = useCart();

    if (items.length === 0) {
        return (
            <div className="cart-page">
                <div className="container">
                    <div className="cart-empty">
                        <div className="cart-empty-icon"><FiShoppingBag /></div>
                        <h2>Your cart is empty</h2>
                        <p>Looks like you haven't added any items yet.</p>
                        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/menu')}>
                            Browse Menu
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <h1 style={{ marginBottom: 'var(--space-xl)', color: 'var(--primary-dark)' }}>Your Cart ({itemCount} items)</h1>

                <div className="cart-layout">
                    {/* Cart Items */}
                    <div className="cart-items">
                        {items.map((item) => (
                            <div key={item.id} className="cart-item">
                                <div className="cart-item-img">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} />
                                    ) : (
                                        <div className="cart-item-img-placeholder"><GiPizzaSlice /></div>
                                    )}
                                </div>

                                <div className="cart-item-details">
                                    <h3>{item.name}</h3>
                                    <span className="cart-item-price">{formatPrice(item.price)}</span>
                                </div>

                                <div className="cart-item-actions">
                                    <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                                        <FiMinus />
                                    </button>
                                    <span className="qty-value">{item.quantity}</span>
                                    <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                        <FiPlus />
                                    </button>
                                </div>

                                <span style={{ fontWeight: 700, minWidth: 70, textAlign: 'right' }}>
                                    {formatPrice(item.price * item.quantity)}
                                </span>

                                <button className="cart-item-remove" onClick={() => removeItem(item.id)}>
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Cart Summary */}
                    <div className="cart-summary">
                        <h2>Order Summary</h2>

                        {/* Order Type Toggle */}
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                            <button
                                className={`category-btn ${orderType === 'delivery' ? 'active' : ''}`}
                                onClick={() => setOrderType('delivery')}
                            >
                                🚗 Delivery
                            </button>
                            <button
                                className={`category-btn ${orderType === 'pickup' ? 'active' : ''}`}
                                onClick={() => setOrderType('pickup')}
                            >
                                🏪 Pickup
                            </button>
                        </div>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        {orderType === 'delivery' && (
                            <div className="summary-row">
                                <span>Delivery Charge</span>
                                <span>
                                    {customerLocation && deliveryInfo ? (
                                        deliveryInfo.isFree ? (
                                            <span className="free-delivery-badge">FREE</span>
                                        ) : deliveryInfo.isOutOfRange ? (
                                            <span style={{ color: 'var(--error)', fontSize: '0.85rem' }}>Out of range</span>
                                        ) : (
                                            formatPrice(deliveryCharge)
                                        )
                                    ) : (
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>At checkout</span>
                                    )}
                                </span>
                            </div>
                        )}

                        {/* Free delivery hint */}
                        {orderType === 'delivery' && subtotal < FREE_DELIVERY_THRESHOLD && subtotal > 0 && (
                            <div className="delivery-hint">
                                💡 Add {formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for <strong>free delivery</strong>!
                            </div>
                        )}

                        {orderType === 'delivery' && subtotal >= FREE_DELIVERY_THRESHOLD && (
                            <div className="delivery-hint delivery-hint-success">
                                🎉 You qualify for <strong>free delivery</strong>!
                            </div>
                        )}

                        <div className="summary-row total">
                            <span>Total</span>
                            <span>{formatPrice(total)}</span>
                        </div>

                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/checkout')}>
                            Proceed to Checkout <FiArrowRight />
                        </button>

                        {orderType === 'delivery' && !customerLocation && (
                            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                📍 Delivery charge will be calculated at checkout using your GPS location
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
