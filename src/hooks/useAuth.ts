'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useAuth(requireAuth: boolean = false) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (requireAuth && status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, requireAuth, router]);

  const user = session?.user as
    | { id: string; email: string; name: string; image?: string | null }
    | undefined;

  return {
    user,
    isAuthenticated: !!session,
    isLoading: status === 'loading',
    session,
  };
}
