/**
 * Netlify/Cloudflare Edge Function: List Files
 * Lists files in Supabase storage bucket.
 * Deploy at: /api/files/list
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
    const response = await fetch(`${SB_URL}/storage/v1/object/list/${BUCKET}`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'apikey': SB_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prefix: '',
        limit: 200,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      })
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to list files' });
    }

    const data = await response.json();
    // Filter out folders (items without id) and map to simpler structure
    const files = data
      .filter(f => f.id)
      .map(f => ({
        name: f.name,
        id: f.id,
        size: f.metadata?.size || null,
        created_at: f.created_at,
        updated_at: f.updated_at,
        metadata: f.metadata
      }));

    res.status(200).json(files);
  } catch (err) {
    console.error('List files error:', err);
    res.status(500).json({ error: 'Failed to list files' });
  }
}