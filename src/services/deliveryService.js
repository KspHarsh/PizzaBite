/**
 * Delivery Service
 * Haversine distance calculation, GPS location, and delivery charge logic.
 */

// ── Café Location ──
export const CAFE_LOCATION = { lat: 29.719988, lng: 76.938602 };

// ── Delivery Constants ──
export const MAX_DELIVERY_RADIUS_KM = 15;      // Block orders beyond 15 km
export const FREE_DELIVERY_THRESHOLD = 150;     // ₹150+ = free delivery
export const CHARGE_PER_KM = 20;                // ₹20 per km
export const MIN_DELIVERY_CHARGE = 20;          // Minimum charge ₹20
export const GPS_BUFFER_M = 200;                // 200m buffer for GPS accuracy

/**
 * Calculate the great-circle distance between two points using the Haversine formula.
 * @param {number} lat1 – Latitude of point 1 (degrees)
 * @param {number} lng1 – Longitude of point 1 (degrees)
 * @param {number} lat2 – Latitude of point 2 (degrees)
 * @param {number} lng2 – Longitude of point 2 (degrees)
 * @returns {number} Distance in kilometres
 */
export const haversineDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const toRad = (deg) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

/**
 * Calculate delivery charge based on distance and subtotal.
 * @param {number} distanceKm – Raw distance from Haversine
 * @param {number} subtotal – Cart subtotal in ₹
 * @returns {{ distanceKm: number, roundedKm: number, deliveryCharge: number, isFree: boolean, isOutOfRange: boolean }}
 */
export const calculateDeliveryCharge = (distanceKm, subtotal) => {
    // Apply 200m GPS buffer (subtract buffer from distance)
    const bufferedDistance = Math.max(0, distanceKm - GPS_BUFFER_M / 1000);

    // Round up to nearest whole km
    const roundedKm = Math.ceil(bufferedDistance);

    // Check if out of delivery range
    const isOutOfRange = bufferedDistance > MAX_DELIVERY_RADIUS_KM;

    if (isOutOfRange) {
        return {
            distanceKm: parseFloat(bufferedDistance.toFixed(2)),
            roundedKm,
            deliveryCharge: 0,
            isFree: false,
            isOutOfRange: true,
        };
    }

    // Free delivery for orders ≥ ₹150
    if (subtotal >= FREE_DELIVERY_THRESHOLD) {
        return {
            distanceKm: parseFloat(bufferedDistance.toFixed(2)),
            roundedKm,
            deliveryCharge: 0,
            isFree: true,
            isOutOfRange: false,
        };
    }

    // Charge = ₹20/km (rounded up), minimum ₹20
    const rawCharge = roundedKm * CHARGE_PER_KM;
    const deliveryCharge = Math.max(MIN_DELIVERY_CHARGE, rawCharge);

    return {
        distanceKm: parseFloat(bufferedDistance.toFixed(2)),
        roundedKm,
        deliveryCharge,
        isFree: false,
        isOutOfRange: false,
    };
};

/**
 * Get the user's current GPS position.
 * @returns {Promise<{ lat: number, lng: number }>}
 */
export const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser.'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
            },
            (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        reject(new Error('Location permission denied. Please enable GPS to proceed with delivery.'));
                        break;
                    case error.POSITION_UNAVAILABLE:
                        reject(new Error('Location unavailable. Please check your GPS settings.'));
                        break;
                    case error.TIMEOUT:
                        reject(new Error('Location request timed out. Please try again.'));
                        break;
                    default:
                        reject(new Error('Unable to retrieve your location.'));
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 60000, // Cache for 1 minute
            }
        );
    });
};
