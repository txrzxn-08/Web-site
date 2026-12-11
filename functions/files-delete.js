/**
 * Netlify/Cloudflare Edge Function: Delete File
 * Deletes file from Supabase storage.
 * Deploy at: /api/files/delete
 */

const SB_URL = 'https://fsqzpzufqxwsgkbgzmqd.supabase.co';
const SB_KEY = 'sb_publishable_M60A5hIUBNTy71reylLLXg_f1_4y4jt';
const BUCKET = 'presentations';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'File name required' });
    }

    const response = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      headers: {
        'Authorization': authHeader,
        'apikey': SB_KEY
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Delete failed' });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Delete failed' });
  }
}