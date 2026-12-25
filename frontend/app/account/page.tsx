import type { Metadata } from 'next';
import { Field, Form, Send } from '../../components/form';
import { api, need } from '../../lib/api';
import { day } from '../../lib/types';
import { changePassword, readNotes, saveProfile } from '../actions';

export const metadata: Metadata = { title: 'Account' };
interface Note {
  id: number;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
export default async function Account() {
  const user = await need('/account'),
    notes = await api<{ data: Note[]; unread: number }>('/notifications');
  return (
    <>
      <h1>Account</h1>
      <div className="split">
        <section>
          <div className="title-row">
            <h2>Messages</h2>
            {notes.unread > 0 && (
              <form action={readNotes}>
                <button className="link">Mark all as read</button>
              </form>
            )}
          </div>
          {!notes.data.length && <p className="empty">No messages yet.</p>}
          <ul className="reviews">
            {notes.data.map((n) => (
              <li key={n.id}>
                <strong>
                  {n.title}
                  {!n.read && ' (new)'}
                </strong>
                <p>{n.message}</p>
                <p className="small">{day(n.createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Your details</h2>
          <p>{user.email}</p>
          <Form action={saveProfile} label="Your details">
            <Field label="Name" name="fullName" value={user.fullName} autoComplete="name" />
            <Field label="Phone" name="phone" type="tel" value={user.phone} autoComplete="tel" />
            <Field label="Address" name="address" value={user.address} autoComplete="street-address" />
            <Send>Save</Send>
          </Form>
          <h2>Change your password</h2>
          <Form action={changePassword} label="Change your password">
            <Field
              label="Password now"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
            />
            <Field
              label="New password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={72}
            />
            <Send>Change it</Send>
          </Form>
        </section>
      </div>
    </>
  );
}
