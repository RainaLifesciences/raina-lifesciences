/* =========================================================
   Raina Lifesciences — Contact Form API  (Edge Function)
   POST /api/contact
   Saves to: Supabase + Google Sheets
   Emails:   Founder notification + Customer auto-reply
   ========================================================= */

export const config = { runtime: 'edge' };

const REQUIRED = ['name', 'phone', 'email'];

function validate(body) {
  const errors = [];
  REQUIRED.forEach(f => {
    if (!body[f] || !String(body[f]).trim()) errors.push(`${f} is required`);
  });
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))
    errors.push('Invalid email address');
  return errors;
}

async function saveToSupabase(data) {
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/inquiries`, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'apikey':        process.env.SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY}`,
      'Prefer':        'return=minimal',
    },
    body: JSON.stringify({
      name: data.name, email: data.email, phone: data.phone,
      company: data.company || null, country: data.country || null,
      role: data.role || null, product: data.product || null,
      quantity: data.quantity || null, message: data.message || null,
      source: 'website-contact-form',
    }),
  });
  if (!res.ok) throw new Error(`Supabase: ${await res.text()}`);
}

async function saveToGoogleSheets(data) {
  if (!process.env.GOOGLE_SHEETS_WEBHOOK) return; // skip if not configured
  const res = await fetch(process.env.GOOGLE_SHEETS_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      timestamp:  new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      name:       data.name,
      email:      data.email,
      phone:      data.phone,
      company:    data.company  || '',
      country:    data.country  || '',
      role:       data.role     || '',
      product:    data.product  || '',
      quantity:   data.quantity || '',
      message:    data.message  || '',
    }),
  });
  if (!res.ok) console.error('Google Sheets error:', await res.text());
}

async function sendFounderEmail(data) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from:    'Raina Website <noreply@rainalifesciences.com>',
      to:      [process.env.FOUNDER_EMAIL || 'info@rainalifesciences.com'],
      subject: `🔔 New Inquiry — ${data.name} | ${data.company || data.role || 'Website'}`,
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#060d1f;padding:28px 32px;border-radius:8px 8px 0 0;">
            <h1 style="color:#1DB887;font-size:16px;margin:0;letter-spacing:0.15em;text-transform:uppercase;">🔔 New Inquiry Received</h1>
            <p style="color:rgba(255,255,255,0.4);font-size:12px;margin:6px 0 0;">Raina Lifesciences Website · ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
          </div>
          <div style="background:#ffffff;padding:28px 32px;border:1px solid #e2e8f0;border-top:none;">
            <p style="font-size:14px;color:#4b5670;margin:0 0 20px;">A new inquiry has been submitted. <strong>Check Google Sheets for full details.</strong></p>
            <table style="width:100%;border-collapse:collapse;">
              ${[
                ['Name',    data.name],
                ['Email',   data.email],
                ['Phone',   data.phone],
                ['Company', data.company  || '—'],
                ['Country', data.country  || '—'],
                ['Role',    data.role     || '—'],
                ['Product', data.product  || '—'],
                ['Qty',     data.quantity || '—'],
              ].map(([l,v]) => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:10px 8px;font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em;white-space:nowrap;width:90px;">${l}</td>
                  <td style="padding:10px 8px;font-size:14px;color:#060d1f;font-weight:500;">${v}</td>
                </tr>`).join('')}
            </table>
            ${data.message ? `
            <div style="margin-top:18px;padding:14px 16px;background:#f8fafc;border-left:3px solid #1e5cf0;border-radius:2px;">
              <p style="font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 6px;">Message</p>
              <p style="font-size:14px;color:#060d1f;line-height:1.7;margin:0;">${data.message}</p>
            </div>` : ''}
            <div style="margin-top:24px;padding:16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:4px;">
              <p style="font-size:13px;color:#166534;margin:0;">📊 Full inquiry saved in <strong>Google Sheets</strong> and <strong>Supabase</strong> for your records.</p>
            </div>
          </div>
          <div style="padding:14px 32px;background:#f8fafc;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;text-align:center;">
            <p style="font-size:11px;color:#94a3b8;margin:0;">Reply to this email to respond directly to ${data.name} at ${data.email}</p>
          </div>
        </div>`,
      reply_to: data.email,
    }),
  });
  if (!res.ok) console.error('Founder email error:', await res.text());
}

async function sendAutoReply(data) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from:    'Raina Lifesciences <info@rainalifesciences.com>',
      to:      [data.email],
      subject: 'We received your inquiry — Raina Lifesciences',
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;">
          <div style="background:#060d1f;padding:32px;text-align:center;border-radius:8px 8px 0 0;">
            <h1 style="color:#ffffff;font-size:22px;font-weight:400;letter-spacing:0.08em;margin:0;">RAINA <span style="color:#1DB887;">LIFESCIENCES</span></h1>
            <p style="color:rgba(255,255,255,0.4);font-size:10px;letter-spacing:0.3em;text-transform:uppercase;margin:8px 0 0;">Precision · Trusted · Pan-India</p>
          </div>
          <div style="padding:32px;background:#ffffff;border:1px solid #e2e8f0;border-top:none;">
            <p style="font-size:16px;color:#060d1f;">Dear ${data.name},</p>
            <p style="font-size:15px;color:#4b5670;line-height:1.8;">Thank you for reaching out. We have received your inquiry and our team will respond within <strong style="color:#060d1f;">one business day</strong>.</p>
            ${data.product ? `<p style="font-size:15px;color:#4b5670;line-height:1.8;">Your interest in <strong style="color:#1e5cf0;">${data.product}</strong> has been noted.</p>` : ''}
            <div style="margin:24px 0;padding:20px;background:#f8fafc;border-radius:4px;">
              <p style="font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:0.15em;margin:0 0 12px;">Need to reach us directly?</p>
              <p style="margin:0;font-size:14px;color:#060d1f;">📞 <a href="tel:+919845565277" style="color:#1e5cf0;">+91 984 556 5277</a></p>
              <p style="margin:8px 0 0;font-size:14px;color:#060d1f;">✉️ <a href="mailto:info@rainalifesciences.com" style="color:#1e5cf0;">info@rainalifesciences.com</a></p>
              <p style="margin:8px 0 0;font-size:14px;color:#060d1f;">💬 <a href="https://wa.me/919845565277" style="color:#1DB887;">WhatsApp us</a></p>
            </div>
          </div>
          <div style="padding:14px 32px;background:#f8fafc;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;text-align:center;">
            <p style="font-size:11px;color:#94a3b8;margin:0;">© 2026 Raina Lifesciences · Shop 17, LGF, Roshan Complex, Sector 66, Noida UP-201301</p>
          </div>
        </div>`,
    }),
  });
  if (!res.ok) console.error('Auto-reply error:', await res.text());
}

export default async function handler(req) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });

  let body;
  try { body = await req.json(); }
  catch { return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers }); }

  const errors = validate(body);
  if (errors.length) return new Response(JSON.stringify({ error: errors[0] }), { status: 422, headers });

  try {
    await Promise.all([
      saveToSupabase(body),
      saveToGoogleSheets(body),
      sendFounderEmail(body),
      sendAutoReply(body),
    ]);
    return new Response(JSON.stringify({ success: true }), { status: 200, headers });
  } catch (err) {
    console.error('Contact API error:', err);
    return new Response(JSON.stringify({ error: 'Server error. Please try again.' }), { status: 500, headers });
  }
}
