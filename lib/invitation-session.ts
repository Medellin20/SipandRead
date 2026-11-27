import { cookies } from 'next/headers';
import { verifyAccessToken } from '@/lib/access-token';

export function hasInvitationSession() {
  try {
    return verifyAccessToken(cookies().get('sip_read_access')?.value);
  } catch {
    return false;
  }
}
