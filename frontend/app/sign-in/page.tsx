import type { Metadata } from 'next';
import Link from 'next/link';
import { Field, Form, Send } from '../../components/form';
import { safePath } from '../../lib/safe-path';
import { signIn } from '../actions';

export const metadata: Metadata = { title: 'Sign in' };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <div className="narrow">
      <h1>Sign in</h1>
      <Form action={signIn}>
        <input type="hidden" name="next" value={safePath((await searchParams).next)} />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        <Send>Sign in</Send>
      </Form>
      <p>
        New here? <Link href="/sign-up">Make an account</Link>
      </p>
    </div>
  );
}
