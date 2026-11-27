import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { GuestShell } from '@/components/sip-read';
import { hasInvitationSession } from '@/lib/invitation-session';

export default function GuestLayout({ children }: { children: ReactNode }) {
  if (!hasInvitationSession()) redirect('/');
  return <GuestShell>{children}</GuestShell>;
}
