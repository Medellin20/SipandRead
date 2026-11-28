import type { ReactNode } from 'react';
import { GuestShell } from '@/components/sip-read';

import { contactEntries, loadEventContacts } from '@/lib/event-data';

export const dynamic = 'force-dynamic';

export default async function GuestLayout({ children }: { children: ReactNode }) {
  const { contacts } = await loadEventContacts();
  return <GuestShell contacts={contactEntries(contacts)}>{children}</GuestShell>;
}
