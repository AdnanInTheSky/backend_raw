import { dbConnect, Order } from './_db.js';

export default async function handler(req, res) {
  const invoice_number = req.method === 'POST' ? req.body.invoice_number : req.query.invoice_number;[cite: 1]

  if (!invoice_number) {
    return res.redirect(302, `${process.env.FRONTEND_URL}/payment-failed?reason=missing_invoice`);
  }

  await dbConnect();

  try {
    const verifyRes = await fetch('https://sandbox.paystation.com.bd/transaction-status', {
      method: 'POST',
      headers: {
        'merchantId': process.env.PAYSTATION_MERCHANT_ID,[cite: 1]
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ invoice_number })[cite: 1]
    });[cite: 1]

    const verifyData = await verifyRes.json();

    if (verifyData.status_code === 200 && verifyData.data.trx_status === 'success') {
      await Order.findOneAndUpdate(
        { invoice_number }, 
        { status: 'success', paystation_trx_id: verifyData.data.trx_id }
      );
      return res.redirect(302, `${process.env.FRONTEND_URL}/payment-success`);
    } else {
      await Order.findOneAndUpdate({ invoice_number }, { status: 'failed' });
      return res.redirect(302, `${process.env.FRONTEND_URL}/payment-failed`);
    }
  } catch (error) {
    return res.redirect(302, `${process.env.FRONTEND_URL}/payment-failed?reason=server_error`);
  }
}