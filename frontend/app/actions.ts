'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api, ApiError, SESSION } from '../lib/api';
import { safePath } from '../lib/safe-path';
import type { Role } from '../lib/types';

/** What a form shows after it was sent. The typed values come back, so nobody has to type them again. */
export interface FormState {
  error?: string;
  done?: string;
  values?: Record<string, string>;
}
const text = (form: FormData, name: string) => String(form.get(name) ?? '');
const number = (form: FormData, name: string) => {
  const v = text(form, name).trim();
  return v === '' ? null : Number(v);
};
async function attempt(form: FormData | null, work: () => Promise<unknown>): Promise<FormState | undefined> {
  try {
    await work();
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    const values: Record<string, string> = {};
    form?.forEach((v, k) => {
      if (typeof v === 'string' && !k.startsWith('$') && !/password/i.test(k)) values[k] = v;
    });
    return { error: e.message, values };
  }
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  let role: Role = 'buyer';
  const failed = await attempt(form, async () => {
    const answer = await api<{ accessToken: string; user: { role: Role } }>('/auth/login', 'POST', {
      email: text(form, 'email'),
      password: text(form, 'password'),
    });
    role = answer.user.role;
    (await cookies()).set(SESSION, answer.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 8 * 60 * 60,
    });
  });
  if (failed) return failed;
  const home = { buyer: '/', supplier: '/', seller: '/sell', admin: '/admin' }[role];
  const next = safePath(form.get('next'));
  redirect(next === '/' ? home : next);
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  let status = '';
  const failed = await attempt(form, async () => {
    const body = Object.fromEntries(
      ['fullName', 'email', 'password', 'phone', 'address', 'role'].map((k) => [k, text(form, k)]),
    );
    ({ status } = await api<{ status: string }>('/auth/register', 'POST', body));
  });
  if (failed) return failed;
  if (status === 'active') return signIn({}, form);
  return { done: 'Your account was sent for approval. You can sign in after an administrator checks it.' };
}

export async function signOut() {
  (await cookies()).delete(SESSION);
  redirect('/');
}

export async function setQuantity(id: number, _: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () => api(`/cart/${id}`, 'PUT', { quantity: number(form, 'quantity') }));
  revalidatePath('/', 'layout');
  return failed ?? { done: 'In your cart' };
}
export async function takeOut(id: number) {
  await api(`/cart/${id}`, 'DELETE');
  revalidatePath('/', 'layout');
}
export async function checkout(_: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () =>
    api('/orders', 'POST', { address: text(form, 'address'), phone: text(form, 'phone') }),
  );
  if (failed) return failed;
  redirect('/orders?new=1');
}
export async function moveOrder(id: number, status: string, _: FormState): Promise<FormState> {
  const failed = await attempt(null, () => api(`/orders/${id}`, 'PATCH', { status }));
  revalidatePath('/orders');
  return failed ?? {};
}
export async function review(id: number, _: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () =>
    api(`/products/${id}/review`, 'PUT', { rating: number(form, 'rating'), comment: text(form, 'comment') }),
  );
  revalidatePath(`/products/${id}`);
  return failed ?? { done: 'Thank you. Your review is on this page.' };
}

export async function saveProduct(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () =>
    api(id ? `/products/${id}` : '/products', id ? 'PATCH' : 'POST', {
      name: text(form, 'name'),
      price: number(form, 'price'),
      stock: number(form, 'stock'),
      description: text(form, 'description'),
      madeOf: text(form, 'madeOf'),
      afterUse: text(form, 'afterUse'),
      picture: text(form, 'picture'),
      categoryId: number(form, 'categoryId'),
    }),
  );
  if (failed) return failed;
  redirect('/sell');
}
export async function removeProduct(id: number) {
  await api(`/products/${id}`, 'DELETE');
  redirect('/sell');
}

export async function offer(productId: number, _: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () =>
    api('/offers', 'POST', { productId, quantity: number(form, 'quantity'), price: number(form, 'price') }),
  );
  return failed ?? { done: 'Your offer was sent to the seller.' };
}
export async function answerOffer(id: number, status: string, _: FormState): Promise<FormState> {
  const failed = await attempt(null, () => api(`/offers/${id}`, 'PATCH', { status }));
  revalidatePath('/offers');
  return failed ?? {};
}

export async function act(id: string, _: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () =>
    api(`/admin/users/${encodeURIComponent(id)}/actions`, 'POST', {
      action: text(form, 'action'),
      comment: text(form, 'comment'),
    }),
  );
  revalidatePath('/admin');
  return failed ?? { done: 'Saved' };
}
export async function addCategory(_: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () => api('/categories', 'POST', { name: text(form, 'name') }));
  revalidatePath('/admin');
  return failed ?? { done: 'Added' };
}
export async function removeCategory(id: number, _: FormState): Promise<FormState> {
  const failed = await attempt(null, () => api(`/categories/${id}`, 'DELETE'));
  revalidatePath('/admin');
  return failed ?? {};
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(form, () =>
    api('/auth/me', 'PATCH', {
      fullName: text(form, 'fullName'),
      phone: text(form, 'phone'),
      address: text(form, 'address'),
    }),
  );
  revalidatePath('/', 'layout');
  return failed ?? { done: 'Saved' };
}
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const failed = await attempt(null, () =>
    api('/auth/me/password', 'POST', {
      current: text(form, 'currentPassword'),
      next: text(form, 'newPassword'),
    }),
  );
  return failed ?? { done: 'Your password is changed.' };
}
export async function readNotes() {
  await api('/notifications/read', 'POST');
  revalidatePath('/', 'layout');
}
