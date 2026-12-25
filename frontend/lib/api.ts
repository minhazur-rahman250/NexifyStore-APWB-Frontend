import 'server-only';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import type { Role, User } from './types';

export const SESSION = 'session';
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Every call to the API goes through here, on the server. The token never reaches the browser's scripts. */
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = (await cookies()).get(SESSION)?.value,
    visitor = (await headers()).get('x-forwarded-for');
  let response: Response;
  try {
    response = await fetch((process.env.API_URL ?? 'http://localhost:7000') + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(visitor && { 'X-Forwarded-For': visitor }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ApiError(503, 'The shop does not answer right now. Try again in a minute.');
  }
  const answer = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  if (response.ok) return answer as T;
  if (response.status === 429) throw new ApiError(429, 'Too many tries. Wait a few minutes.');
  if (response.status >= 500)
    throw new ApiError(response.status, 'Something went wrong in the shop. Try again.');
  const { message } = (answer ?? {}) as { message?: string | string[] };
  throw new ApiError(response.status, [message ?? 'That did not work'].flat().join('. '));
}

/** For pages: something that does not exist shows the "not found" page. */
export const load = <T>(path: string) =>
  api<T>(path).catch((e: unknown) => {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  });

/** The signed-in person, or null. Asked once for each page. */
export const me = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has(SESSION)) return null;
  return api<User>('/auth/me').catch((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  });
});

/** The API checks every request itself. This only sends people to the right page. */
export async function need(here: string, ...roles: Role[]) {
  const user = await me();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(here)}`);
  if (roles.length && !roles.includes(user.role)) redirect('/');
  return user;
}
