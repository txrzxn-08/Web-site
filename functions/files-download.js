/**
 * Netlify/Cloudflare Edge Function: Download File
 * Streams file from Supabase storage.
 * Deploy at: /api/files/download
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

    const response = await fetch(`${SB_URL}/storage/v1/object/authenticated/${BUCKET}/${encodeURIComponent(name)}`, {
      headers: {
        'Authorization': authHeader,
        'apikey': SB_KEY
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Download failed' });
    }

    // Stream the file
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();

    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${name.replace(/^\d+_/, '')}"`);
    res.setHeader('Content-Length', arrayBuffer.byteLength);
    res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: 'Download failed' });
  }
}