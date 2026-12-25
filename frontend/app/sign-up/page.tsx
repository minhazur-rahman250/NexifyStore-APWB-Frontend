import type { Metadata } from 'next';
import Link from 'next/link';
import { Choice, Field, Form, Send } from '../../components/form';
import { signUp } from '../actions';

export const metadata: Metadata = { title: 'Make an account' };
export default function SignUp() {
  return (
    <div className="narrow">
      <h1>Make an account</h1>
      <Form action={signUp}>
        <Choice
          label="I want to"
          name="role"
          value="buyer"
          options={[
            { value: 'buyer', label: 'Buy' },
            { value: 'seller', label: 'Sell my products (needs approval)' },
            { value: 'supplier', label: 'Supply stock to sellers (needs approval)' },
          ]}
        />
        <Field label="Name" name="fullName" autoComplete="name" hint="Sellers: use the name of your shop." />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
          hint="At least 10 characters. A few words together are easy to remember."
        />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
        <Field label="Address" name="address" autoComplete="street-address" />
        <Send>Make my account</Send>
      </Form>
      <p>
        Have one already? <Link href="/sign-in">Sign in</Link>
      </p>
    </div>
  );
}
