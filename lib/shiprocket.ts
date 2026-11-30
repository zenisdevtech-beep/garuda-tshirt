let cachedToken: { token: string; expiresAt: number } | null = null;

// Store origin: Vadodara, Gujarat (390001)
const VADODARA_COORDS = { lat: 22.3072, lon: 73.1812 };

const CITY_COORDS: Record<string, { lat: number; lon: number }> = {
  vadodara: { lat: 22.3072, lon: 73.1812 },
  baroda: { lat: 22.3072, lon: 73.1812 },
  anand: { lat: 22.5645, lon: 72.9289 },
  bharuch: { lat: 21.7051, lon: 72.9959 },
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  surat: { lat: 21.1702, lon: 72.8311 },
  gandhinagar: { lat: 23.2156, lon: 72.6369 },
  rajkot: { lat: 22.3039, lon: 70.8022 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  thane: { lat: 19.2183, lon: 72.9781 },
  pune: { lat: 18.5204, lon: 73.8567 },
  nashik: { lat: 19.9975, lon: 73.7898 },
  indore: { lat: 22.7196, lon: 75.8577 },
  bhopal: { lat: 23.2599, lon: 77.4126 },
  udaipur: { lat: 24.5854, lon: 73.7125 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  jodhpur: { lat: 26.2389, lon: 73.0243 },
  delhi: { lat: 28.6139, lon: 77.209 },
  'new delhi': { lat: 28.6139, lon: 77.209 },
  gurugram: { lat: 28.4595, lon: 77.0266 },
  noida: { lat: 28.5355, lon: 77.391 },
  nagpur: { lat: 21.1458, lon: 79.0882 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  lucknow: { lat: 26.8467, lon: 80.9462 },
  chandigarh: { lat: 30.7333, lon: 76.7794 },
  kochi: { lat: 9.9312, lon: 76.2673 },
  thiruvananthapuram: { lat: 8.5241, lon: 76.9366 },
  guwahati: { lat: 26.1445, lon: 91.7362 },
  srinagar: { lat: 34.0837, lon: 74.7973 },
  patna: { lat: 25.5941, lon: 85.1376 },
  bhubaneswar: { lat: 20.2961, lon: 85.8245 },
};

const STATE_COORDS: Record<string, { lat: number; lon: number }> = {
  gujarat: { lat: 22.6708, lon: 71.5724 },
  maharashtra: { lat: 19.7515, lon: 75.7139 },
  rajasthan: { lat: 27.0238, lon: 74.2179 },
  'madhya pradesh': { lat: 22.9734, lon: 78.6569 },
  goa: { lat: 15.2993, lon: 74.124 },
  delhi: { lat: 28.7041, lon: 77.1025 },
  haryana: { lat: 29.0588, lon: 76.0856 },
  punjab: { lat: 31.1471, lon: 75.3412 },
  'uttar pradesh': { lat: 26.8467, lon: 80.9462 },
  uttarakhand: { lat: 30.0668, lon: 79.0193 },
  'himachal pradesh': { lat: 31.1048, lon: 77.1734 },
  'jammu and kashmir': { lat: 33.7782, lon: 76.5762 },
  karnataka: { lat: 15.3173, lon: 75.7139 },
  telangana: { lat: 18.1124, lon: 79.0193 },
  'andhra pradesh': { lat: 15.9129, lon: 79.74 },
  'tamil nadu': { lat: 11.1271, lon: 78.6569 },
  kerala: { lat: 10.8505, lon: 76.2711 },
  'west bengal': { lat: 22.9868, lon: 87.855 },
  odisha: { lat: 20.9517, lon: 85.0985 },
  bihar: { lat: 25.0961, lon: 85.3131 },
  jharkhand: { lat: 23.6102, lon: 85.2799 },
  chhattisgarh: { lat: 21.2787, lon: 81.8661 },
  assam: { lat: 26.2006, lon: 92.9376 },
};

function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
}

export function estimateDeliveryFromVadodara(params: {
  pincode: string;
  city?: string;
  state?: string;
}) {
  const cityKey = (params.city || '').trim().toLowerCase();
  const stateKey = (params.state || '').trim().toLowerCase();

  let coords = CITY_COORDS[cityKey] || STATE_COORDS[stateKey];
  if (!coords) {
    // Fallback by Indian PIN first digit zone
    const firstDigit = params.pincode[0];
    const zoneMap: Record<string, { lat: number; lon: number }> = {
      '1': { lat: 28.61, lon: 77.21 }, // North
      '2': { lat: 26.85, lon: 80.95 }, // UP/UK
      '3': { lat: 23.02, lon: 72.57 }, // GJ/RJ
      '4': { lat: 19.08, lon: 72.88 }, // MH/MP/GA
      '5': { lat: 17.39, lon: 78.49 }, // TS/AP/KA
      '6': { lat: 11.13, lon: 78.66 }, // TN/KL
      '7': { lat: 22.57, lon: 88.36 }, // WB/OR/NE
      '8': { lat: 25.09, lon: 85.31 }, // BR/JH
      '9': { lat: 30.73, lon: 76.78 }, // Army/Special
    };
    coords = zoneMap[firstDigit] || { lat: 22.5, lon: 77.0 };
  }

  // Approximate road distance factor (~1.22x straight-line)
  const airKm = haversineKm(VADODARA_COORDS, coords);
  const roadKm = params.pincode.startsWith('390') ? Math.max(5, airKm) : Math.round(airKm * 1.22);

  let estimatedDays = 12;
  let deliveryWindow = '9–12 business days';

  if (roadKm <= 150) {
    estimatedDays = 3;
    deliveryWindow = '2–3 business days';
  } else if (roadKm <= 500) {
    estimatedDays = 5;
    deliveryWindow = '3–5 business days';
  } else if (roadKm <= 1000) {
    estimatedDays = 7;
    deliveryWindow = '5–7 business days';
  } else if (roadKm <= 1800) {
    estimatedDays = 9;
    deliveryWindow = '7–9 business days';
  }

  return {
    distanceKm: roadKm,
    estimatedDays,
    deliveryWindow,
    origin: 'Vadodara, Gujarat',
  };
}

export function isShiprocketConfigured(): boolean {
  return Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);
}

async function getShiprocketToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) {
    throw new Error('Shiprocket credentials (SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD) are not configured.');
  }

  const res = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Shiprocket auth failed: ${text}`);
  }
  const data = (await res.json()) as { token: string };
  cachedToken = {
    token: data.token,
    expiresAt: Date.now() + 8 * 24 * 60 * 60 * 1000,
  };
  return data.token;
}

export async function checkPinServiceability(
  deliveryPincode: string,
  cod = false,
  location?: { city?: string; state?: string }
) {
  if (!/^\d{6}$/.test(deliveryPincode)) {
    return {
      serviceable: false,
      source: 'validation' as const,
      message: 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  const estimate = estimateDeliveryFromVadodara({
    pincode: deliveryPincode,
    city: location?.city,
    state: location?.state,
  });

  if (!isShiprocketConfigured()) {
    return {
      serviceable: true,
      source: 'vadodara-distance' as const,
      ...estimate,
      codAvailable: true,
      courierName: 'Pan-India Express',
      message: `Dispatches from Vadodara (~${estimate.distanceKm} km) · Delivery in ${estimate.deliveryWindow}.`,
    };
  }

  const token = await getShiprocketToken();
  const pickup = process.env.SHIPROCKET_PICKUP_PINCODE || '390001';
  const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${deliveryPincode}&weight=0.5&cod=${cod ? 1 : 0}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to check Shiprocket serviceability');
  }
  const json = await res.json();
  const couriers = json?.data?.available_courier_companies || [];
  if (couriers.length === 0) {
    return {
      serviceable: false,
      source: 'shiprocket' as const,
      message: 'Delivery is currently unavailable for this PIN code.',
    };
  }
  const best = couriers[0];
  return {
    serviceable: true,
    source: 'shiprocket' as const,
    distanceKm: estimate.distanceKm,
    origin: estimate.origin,
    estimatedDays: Number(best.estimated_delivery_days || estimate.estimatedDays),
    deliveryWindow: `${best.estimated_delivery_days || estimate.estimatedDays} business days`,
    codAvailable: Boolean(best.cod),
    courierName: best.courier_name as string,
    freightCharge: Math.ceil(Number(best.rate || 0)),
    message: `Dispatches from Vadodara (~${estimate.distanceKm} km) · Delivery in ${best.estimated_delivery_days || estimate.deliveryWindow} via ${best.courier_name}.`,
  };
}

export async function createShiprocketOrder(params: {
  orderNumber: string;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: 'RAZORPAY' | 'COD';
  subtotal: number;
  items: Array<{ name: string; sku: string; units: number; selling_price: number }>;
}) {
  if (!isShiprocketConfigured()) {
    return {
      created: false,
      reason: 'Shiprocket credentials (SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD) are not configured.',
    };
  }

  const token = await getShiprocketToken();
  const res = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      order_id: params.orderNumber,
      order_date: params.orderDate,
      pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || 'Primary',
      billing_customer_name: params.customerName,
      billing_last_name: '',
      billing_address: params.addressLine1,
      billing_address_2: params.addressLine2 || '',
      billing_city: params.city,
      billing_pincode: params.pinCode,
      billing_state: params.state,
      billing_country: 'India',
      billing_email: params.customerEmail,
      billing_phone: params.customerPhone,
      shipping_is_billing: true,
      order_items: params.items,
      payment_method: params.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
      sub_total: params.subtotal,
      length: 30,
      breadth: 25,
      height: 5,
      weight: 0.5,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Shiprocket order creation failed');
  }

  return {
    created: true,
    shiprocketOrderId: String(data.order_id || ''),
    shiprocketShipmentId: String(data.shipment_id || ''),
    awbCode: data.awb_code ? String(data.awb_code) : undefined,
    courierName: data.courier_name ? String(data.courier_name) : undefined,
  };
}
