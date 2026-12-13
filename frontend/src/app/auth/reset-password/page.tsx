import { redirect } from 'next/navigation';

// Verification and password reset now use emailed codes on /auth; older links land there.
export default function LegacyEmailLinkRoute() {
  redirect('/auth');
}
