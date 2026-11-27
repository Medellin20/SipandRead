import { LibraryAccessForm, LibraryPage } from '@/components/sip-read';
import { hasInvitationSession } from '@/lib/invitation-session';

export const metadata = { title: 'Bibliothèque | Sip & Read' };

export default function Page() {
  return hasInvitationSession() ? <LibraryPage /> : <LibraryAccessForm />;
}
