import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';

const router = Router();

router.get('/', async (req, res) => {
  const timestamp = new Date().toISOString();

  if (!isSupabaseConfigured || !supabaseAdmin) {
    return res.status(200).json({
      status: 'ok',
      database: 'not_configured',
      message: 'Backend is running. Configure SUPABASE_URL and keys in server/.env to enable database keep-alive.',
      timestamp
    });
  }

  try {
    // Check if Supabase connection is active.
    // Using a lightweight query or rpc/auth health check. If the profiles table hasn't been created yet via schema.sql,
    // we verify auth or catch table absence gracefully.
    const { error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1 });

    if (error) {
      // Fallback check against profiles table
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('id', { head: true, count: 'exact' })
        .limit(1);

      if (profileError) {
        return res.status(200).json({
          status: 'ok',
          database: 'connected_schema_pending',
          note: 'Supabase connected. Please run supabase/schema.sql in your Supabase SQL Editor.',
          timestamp
        });
      }
    }

    return res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp
    });
  } catch (err) {
    return res.status(503).json({
      status: 'degraded',
      database: 'unreachable',
      error: err.message,
      timestamp
    });
  }
});

export default router;

