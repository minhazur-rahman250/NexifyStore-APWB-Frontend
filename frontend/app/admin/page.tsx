import type { Metadata } from 'next';
import Link from 'next/link';
import { Choice, Field, Form, Send } from '../../components/form';
import { api, load, need } from '../../lib/api';
import { type Category, day, type Paged, type Person, type Role, taka, type User } from '../../lib/types';
import { act, addCategory, removeCategory } from '../actions';

export const metadata: Metadata = { title: 'Admin' };
interface Stats {
  users: { role: Role; status: string; count: number }[];
  orders: { status: string; count: number; amount: number }[];
  products: number;
}
interface Log {
  id: number;
  action: string;
  comment: string;
  createdAt: string;
  admin: Person;
  target: Person;
}
const ACTIONS: Record<User['status'], string[]> = {
  pending: ['Approve', 'Reject'],
  active: ['Warn', 'Suspend', 'Ban', 'Delete'],
  inactive: ['Approve', 'Delete'],
};

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  await need('/admin', 'admin');
  const { status = 'pending', page = '1' } = await searchParams;
  const [stats, users, logs, categories] = await Promise.all([
    api<Stats>('/admin/stats'),
    load<Paged<User>>(`/admin/users?${new URLSearchParams({ status, page })}`),
    api<Paged<Log>>('/admin/logs'),
    api<Category[]>('/categories'),
  ]);
  const people = (s: string) => stats.users.filter((u) => u.status === s).reduce((n, u) => n + u.count, 0);
  const paid = stats.orders.find((o) => o.status === 'Delivered');
  return (
    <>
      <h1>Admin</h1>
      <p>
        {stats.products} products on sale. {stats.orders.reduce((n, o) => n + o.count, 0)} orders, and{' '}
        {taka(paid?.amount ?? 0)} paid on delivery.
      </p>
      <div className="split">
        <section>
          <h2>People</h2>
          <nav className="filters" aria-label="People by status">
            {[
              ['pending', 'Waiting'],
              ['active', 'Active'],
              ['inactive', 'Closed'],
            ].map(([s, label]) => (
              <Link key={s} href={`/admin?status=${s}`} aria-current={s === status ? 'page' : undefined}>
                {label} ({people(s!)})
              </Link>
            ))}
          </nav>
          {!users.count && <p className="empty">Nobody here.</p>}
          <ul className="orders">
            {users.data.map((u) => (
              <li key={u.id}>
                <h3>{u.fullName}</h3>
                <p className="small">
                  {u.role}, {u.email}, since {day(u.createdAt)}
                </p>
                {u.role !== 'admin' && (
                  <Form action={act.bind(null, u.id)} className="act" label={`Change ${u.fullName}`}>
                    <Choice
                      label="Action"
                      name="action"
                      options={ACTIONS[u.status].map((a) => ({ value: a, label: a }))}
                    />
                    <Field label="Reason" name="comment" minLength={3} maxLength={500} />
                    <Send>Do it</Send>
                  </Form>
                )}
              </li>
            ))}
          </ul>
          {users.pages > 1 && (
            <nav className="pages" aria-label="Pages">
              {users.page > 1 && (
                <Link href={`/admin?status=${status}&page=${users.page - 1}`}>Previous</Link>
              )}
              <span>
                Page {users.page} of {users.pages}
              </span>
              {users.page < users.pages && (
                <Link href={`/admin?status=${status}&page=${users.page + 1}`}>Next</Link>
              )}
            </nav>
          )}
        </section>
        <section>
          <h2>Categories</h2>
          <ul className="plain">
            {categories.map((c) => (
              <li key={c.id}>
                <span>{c.name}</span>
                <Form action={removeCategory.bind(null, c.id)} className="inline" label={`Remove ${c.name}`}>
                  <Send quiet>Remove</Send>
                </Form>
              </li>
            ))}
          </ul>
          <Form action={addCategory} label="Add a category">
            <Field label="New category" name="name" minLength={2} maxLength={60} />
            <Send>Add</Send>
          </Form>
          <h2>What administrators did</h2>
          {!logs.count && <p className="empty">Nothing yet.</p>}
          <ul className="reviews">
            {logs.data.map((l) => (
              <li key={l.id}>
                <strong>
                  {l.action}: {l.target.fullName}
                </strong>
                <p>{l.comment}</p>
                <p className="small">
                  {l.admin.fullName}, {day(l.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
