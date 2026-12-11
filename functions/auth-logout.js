/**
 * Netlify/Cloudflare Edge Function: Auth Logout
 * Revokes Supabase session.
 * Deploy at: /api/auth/logout
 */

const SB_URL = 'https://fsqzpzufqxwsgkbgzmqd.supabase.co';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    await fetch(`${SB_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'apikey': 'sb_publishable_M60A5hIUBNTy71reylLLXg_f1_4y4jt'
      }
    });
    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(200).json({ success: true }); // Always succeed locally
  }
}