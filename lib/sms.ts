export function isSmsConfigured(): boolean {
  const hasTwilio = Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER
  );
  const hasFast2Sms = Boolean(process.env.FAST2SMS_API_KEY);
  return hasTwilio || hasFast2Sms;
}

function formatIndianE164(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
  return phone.startsWith('+') ? phone : `+${digits}`;
}

export async function sendSms(params: {
  to: string;
  message: string;
}): Promise<{ sent: boolean; provider?: string; reason?: string }> {
  if (!isSmsConfigured()) {
    return {
      sent: false,
      reason: 'SMS provider (Twilio or Fast2SMS) is not configured in .env.',
    };
  }

  const toE164 = formatIndianE164(params.to);

  // Option 1: Twilio REST API
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const token = process.env.TWILIO_AUTH_TOKEN;
      const from = process.env.TWILIO_FROM_NUMBER;
      const auth = Buffer.from(`${sid}:${token}`).toString('base64');

      const body = new URLSearchParams({
        To: toE164,
        From: from,
        Body: params.message,
      });

      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        return { sent: false, provider: 'twilio', reason: errText };
      }
      return { sent: true, provider: 'twilio' };
    } catch (err) {
      return {
        sent: false,
        provider: 'twilio',
        reason: err instanceof Error ? err.message : 'Twilio SMS failed',
      };
    }
  }

  // Option 2: Fast2SMS (India)
  if (process.env.FAST2SMS_API_KEY) {
    try {
      const tenDigits = params.to.replace(/\D/g, '').slice(-10);
      const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'q',
          message: params.message,
          numbers: tenDigits,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.return === false) {
        return {
          sent: false,
          provider: 'fast2sms',
          reason: data?.message || 'Fast2SMS failed',
        };
      }
      return { sent: true, provider: 'fast2sms' };
    } catch (err) {
      return {
        sent: false,
        provider: 'fast2sms',
        reason: err instanceof Error ? err.message : 'Fast2SMS failed',
      };
    }
  }

  return { sent: false, reason: 'No SMS provider configured.' };
}

export async function sendOrderConfirmationSms(order: {
  orderNumber: string;
  customerPhone: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
}) {
  return sendSms({
    to: order.customerPhone,
    message: `GARUDA: Order ${order.orderNumber} confirmed! Total: Rs.${order.total} (${order.paymentMethod} - ${order.paymentStatus}). Thank you for shopping with GARUDA.`,
  });
}

export async function sendOrderStatusSms(order: {
  orderNumber: string;
  customerPhone: string;
  orderStatus: string;
  awbCode?: string | null;
}) {
  const tracking = order.awbCode ? ` Tracking AWB: ${order.awbCode}.` : '';
  return sendSms({
    to: order.customerPhone,
    message: `GARUDA: Your order ${order.orderNumber} status is now ${order.orderStatus}.${tracking}`,
  });
}

export async function sendAdminNewOrderSms(order: {
  orderNumber: string;
  customerName: string;
  total: number;
  paymentMethod: string;
}) {
  const adminPhone = process.env.ADMIN_ALERT_PHONE;
  if (!adminPhone) {
    return { sent: false, reason: 'ADMIN_ALERT_PHONE not configured.' };
  }
  return sendSms({
    to: adminPhone,
    message: `GARUDA NEW ORDER: ${order.orderNumber} from ${order.customerName} for Rs.${order.total} (${order.paymentMethod}).`,
  });
}
