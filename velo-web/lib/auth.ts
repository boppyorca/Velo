import { getServerSession, SignInOptions } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export type { User } from 'next-auth';

export interface ExtendedUser {
  id: string;
  email: string;
  name: string;
  accessToken: string;
  refreshToken: string;
}

/**
 * Get session server-side
 */
export async function getSession() {
  return await getServerSession(authOptions);
}

/**
 * Get current user from session
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user as ExtendedUser | undefined;
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated() {
  const session = await getSession();
  return !!session;
}

/**
 * Require authentication - redirect if not authenticated
 * Use in Server Components or API routes
 */
export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session.user as ExtendedUser;
}

/**
 * Sign in with credentials
 * Client-side helper
 */
export async function signInWithCredentials(
  email: string,
  password: string
) {
  const { signIn } = await import('next-auth/react');
  
  const result = await signIn('credentials', {
    email,
    password,
    redirect: false,
  });

  return result;
}

/**
 * Sign out
 * Client-side helper
 */
export async function signOut() {
  const { signOut } = await import('next-auth/react');
  return await signOut({ redirect: false, callbackUrl: '/login' });
}

/**
 * Get access token from session
 * Use for API calls
 */
export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  if (!session?.user) return null;
  return (session.user as any).accessToken || null;
}
