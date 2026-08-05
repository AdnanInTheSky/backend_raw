import { dbConnect, Order } from './_db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  await dbConnect();
  
  const { amount, cust_name, cust_phone, cust_email, cust_address } = req.body;
  const invoice_number = `INV-${Date.now()}`;

  await Order.create({ invoice_number, customer_name: cust_name, customer_phone: cust_phone, amount });

  const payload = new FormData();
  payload.append('merchantId', process.env.PAYSTATION_MERCHANT_ID);[cite: 1]
  payload.append('password', process.env.PAYSTATION_PASSWORD);[cite: 1]
  payload.append('invoice_number', invoice_number);[cite: 1]
  payload.append('currency', 'BDT');[cite: 1]
  payload.append('payment_amount', amount.toString());[cite: 1]
  payload.append('reference', 'Website Order');[cite: 1]
  payload.append('cust_name', cust_name);[cite: 1]
  payload.append('cust_phone', cust_phone);[cite: 1]
  payload.append('cust_email', cust_email);[cite: 1]
  payload.append('cust_address', cust_address || 'N/A');[cite: 1]
  payload.append('callback_url', `${process.env.BACKEND_URL}/api/callback`);[cite: 1]
  payload.append('checkout_items', 'Digital Goods');[cite: 1]

  try {
    const response = await fetch('https://sandbox.paystation.com.bd/initiate-payment', {
      method: 'POST',
      body: payload
    });[cite: 1]
    
    const data = await response.json();

    if (data.status_code === 200 && data.status === 'success') {
      return res.status(200).json({ payment_url: data.payment_url });
    } else {
      return res.status(400).json({ error: 'Gateway failed to initiate', details: data });
    }
  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}