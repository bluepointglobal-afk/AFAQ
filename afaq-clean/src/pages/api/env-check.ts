import type { NextApiRequest, NextApiResponse } from 'next';
export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  const hasUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
  const hasAnon = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasSvc = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  res.status(200).json({
    NEXT_PUBLIC_SUPABASE_URL: hasUrl ? 'set' : 'missing',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: hasAnon ? 'set' : 'missing',
    SUPABASE_SERVICE_ROLE_KEY: hasSvc ? 'set' : 'missing',
  });
}
