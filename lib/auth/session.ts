import { auth, currentUser } from '@clerk/nextjs/server';
import { SessionPayload } from './jwt';

export async function getSessionUser(): Promise<SessionPayload | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const email = user?.emailAddresses?.[0]?.emailAddress ?? '';
  const name =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.username ||
    'User';

  return {
    userId,
    email,
    name,
  };
}
