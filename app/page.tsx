import { redirect } from 'next/navigation';
import { InvitationPage } from '@/components/sip-read';
import { hasInvitationSession } from '@/lib/invitation-session';

export default function Home() {
  if (hasInvitationSession()) redirect('/accueil');
  return <InvitationPage />;
}
