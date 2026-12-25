import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import '@fontsource-variable/rethink-sans';
import './globals.css';
import { api, me } from '../lib/api';
import type { Cart, Role } from '../lib/types';
import { signOut } from './actions';

export const metadata: Metadata = {
  title: { default: 'NexifyStore', template: '%s, NexifyStore' },
  description:
    'Everyday things made from jute, clay, bamboo and steel. Each one says what it is made of and what to do with it after use.',
};
const LINKS: Record<Role, [string, string][]> = {
  buyer: [['/orders', 'Orders']],
  seller: [
    ['/sell', 'My products'],
    ['/orders', 'Orders'],
    ['/offers', 'Offers'],
  ],
  supplier: [['/offers', 'My offers']],
  admin: [
    ['/admin', 'Admin'],
    ['/orders', 'Orders'],
  ],
};

export default async function Layout({ children }: { children: ReactNode }) {
  // If the API is down, the page below says so. The header must not hide that message.
  const user = await me().catch(() => null);
  const [cart, notes] = await Promise.all([
    user?.role === 'buyer' ? api<Cart>('/cart').catch(() => null) : null,
    user ? api<{ unread: number }>('/notifications').catch(() => null) : null,
  ]);
  const inCart = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="top">
          <Link href="/" className="logo">
            NexifyStore
          </Link>
          <nav aria-label="Main">
            <Link href="/">Shop</Link>
            {user &&
              LINKS[user.role].map(([href, label]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            {user?.role === 'buyer' && <Link href="/cart">Cart{inCart > 0 && ` (${inCart})`}</Link>}
            {user ? (
              <>
                <Link href="/account">Account{!!notes?.unread && ` (${notes.unread} new)`}</Link>
                <form action={signOut}>
                  <button className="link">Sign out</button>
                </form>
              </>
            ) : (
              <Link href="/sign-in">Sign in</Link>
            )}
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <p>NexifyStore is a student project with sample products. No real goods are sold.</p>
          <p>
            <a href="https://github.com/minhazur-rahman250/NexifyStore-APWB-Frontend">Read the code</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
