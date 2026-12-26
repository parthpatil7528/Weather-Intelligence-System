import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

export async function requireAuth(req, res, next) {
  try {
    if (!isSupabaseConfigured || !supabaseAdmin) {
      return res.status(503).json({
        error: 'Authentication service is not configured. Please set Supabase environment variables.'
      });
    }

    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }

    const token = authHeader.slice(7).trim();
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Invalid or expired session token.' });
    }

    req.user = data.user;
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}
