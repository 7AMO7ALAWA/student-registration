export default function handler(req, res) {
  if (req.method === 'GET') {
    res.status(200).json({
      supabase_url: process.env.SUPABASE_URL,
      supabase_key: process.env.SUPABASE_KEY,
      admin_pass: process.env.ADMIN_PASS
    });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
