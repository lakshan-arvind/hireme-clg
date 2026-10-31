import type { NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';

// Next.js 16 "proxy" (formerly middleware): keeps Supabase sessions refreshed.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Skip static assets, images, and the FastAPI passthrough.
    '/((?!_next/static|_next/image|favicon.ico|api/|health|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
