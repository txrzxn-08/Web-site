/**
 * Netlify/Cloudflare Edge Function: Upload File
 * Uploads file to Supabase storage.
 * Deploy at: /api/files/upload
 */

const SB_URL = 'https://fsqzpzufqxwsgkbgzmqd.supabase.co';
const SB_KEY = 'sb_publishable_M60A5hIUBNTy71reylLLXg_f1_4y4jt';
const BUCKET = 'presentations';
const MAX_SIZE = 50 * 1024 * 1024; // 50MB

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    // Parse multipart form data
    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('multipart/form-data')) {
      return res.status(400).json({ error: 'Expected multipart/form-data' });
    }

    // For edge functions, we need to handle the request body
    // This is a simplified version - in production use a proper multipart parser
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return res.status(400).json({ error: 'No file provided' });
    }

    if (file.size > MAX_SIZE) {
      return res.status(413).json({ error: 'File too large (max 50MB)' });
    }

    const fileName = file.name;
    const arrayBuffer = await file.arrayBuffer();

    const response = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${encodeURIComponent(fileName)}`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'apikey': SB_KEY,
        'Content-Type': file.type || 'application/octet-stream',
        'x-upsert': 'false'
      },
      body: arrayBuffer
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Upload failed' }));
      return res.status(response.status).json({ error: err.message || 'Upload failed' });
    }

    res.status(200).json({ success: true, name: fileName });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Upload failed' });
  }
}