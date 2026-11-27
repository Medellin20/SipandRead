import type { ReactNode } from 'react';
import { GuestShell } from '@/components/sip-read';

export default function GuestLayout({ children }: { children: ReactNode }) {
  return <GuestShell>{children}</GuestShell>;
}
