/**
 * Netlify/Cloudflare Edge Function: Auth Login
 * Exchanges email/password for Supabase access token.
 * Deploy at: /api/auth/login
 */

const SB_URL = 'https://fsqzpzufqxwsgkbgzmqd.supabase.co';
const SB_KEY = 'sb_publishable_M60A5hIUBNTy71reylLLXg_f1_4y4jt'; // Publishable key is safe client-side

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const response = await fetch(`${SB_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'apikey': SB_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Return the access token (client uses this for subsequent calls)
    res.status(200).json({ token: data.access_token });
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
}