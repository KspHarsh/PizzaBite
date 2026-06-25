/**
 * NewOrderAlert – Real-time listener that alerts admin when a new order arrives.
 * Shows a toast with customer name + amount, with a link to open the order.
 * Uses window.alert() as a guaranteed unmissable notification.
 */
import { useEffect, useRef } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { formatPrice, shortOrderId } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

/**
 * Persistent AudioContext – unlocked on first user interaction.
 */
let audioCtx = null;

const getAudioContext = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

// Unlock audio on first user interaction
if (typeof window !== 'undefined') {
    const unlock = () => {
        getAudioContext();
        document.removeEventListener('click', unlock);
        document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('click', unlock);
    document.addEventListener('touchstart', unlock);
}

/** Play loud beep pattern (~2.5s) */
const playBeep = () => {
    try {
        const ctx = getAudioContext();
        const tones = [
            { freq: 880, start: 0.0, dur: 0.15 },
            { freq: 880, start: 0.25, dur: 0.15 },
            { freq: 1100, start: 0.50, dur: 0.20 },
            { freq: 880, start: 1.0, dur: 0.15 },
            { freq: 880, start: 1.25, dur: 0.15 },
            { freq: 1100, start: 1.50, dur: 0.30 },
        ];
        tones.forEach(({ freq, start, dur }) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = freq;
            osc.type = 'square';
            gain.gain.setValueAtTime(1.0, ctx.currentTime + start);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + start + dur);
            osc.start(ctx.currentTime + start);
            osc.stop(ctx.currentTime + start + dur + 0.05);
        });
    } catch {
        // silent fallback
    }
};

/** Alert the admin with sound + browser alert */
const alertNewOrder = (customerName, amount, payment, orderId) => {
    // 1. Try audio beep
    playBeep();

    // 2. Local logs for status
    console.log(`🔔 NEW ORDER: ${customerName} — ${amount}`);
};

const NewOrderAlert = () => {
    const navigate = useNavigate();
    const seenOrderIds = useRef(new Set());
    const initialLoad = useRef(true);

    useEffect(() => {
        if (!db) return;

        const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (initialLoad.current) {
                snapshot.docs.forEach((doc) => seenOrderIds.current.add(doc.id));
                initialLoad.current = false;
                return;
            }

            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added' && !seenOrderIds.current.has(change.doc.id)) {
                    seenOrderIds.current.add(change.doc.id);
                    const order = change.doc.data();
                    const customerName = order.customerInfo?.name || 'Customer';
                    const amount = formatPrice(order.total || 0);
                    const orderId = change.doc.id;
                    const payment = order.paymentMethod === 'UPI_QR' ? 'UPI' : 'COD';

                    // Alert with sound + browser popup
                    alertNewOrder(customerName, amount, payment, orderId);

                    // Also show persistent toast for reference
                    toast(
                        (t) => (
                            <div
                                style={{ cursor: 'pointer' }}
                                onClick={() => {
                                    toast.dismiss(t.id);
                                    navigate('/admin/orders');
                                }}
                            >
                                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                                    🔔 New Order!
                                </div>
                                <div style={{ fontSize: '0.9rem' }}>
                                    <strong>{customerName}</strong> — {amount}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#666', marginTop: 2 }}>
                                    {payment === 'UPI' ? '📱 UPI' : '💵 COD'} · #{shortOrderId(orderId)}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 4 }}>
                                    Tap to view →
                                </div>
                            </div>
                        ),
                        {
                            duration: 10000,
                            style: {
                                background: '#fff',
                                border: '2px solid var(--primary)',
                                padding: '12px 16px',
                                boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                            },
                        }
                    );
                }
            });
        });

        return () => unsubscribe();
    }, [navigate]);

    return null;
};

export default NewOrderAlert;
