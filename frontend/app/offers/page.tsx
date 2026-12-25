import type { Metadata } from 'next';
import Link from 'next/link';
import { Form, Send } from '../../components/form';
import { api, need } from '../../lib/api';
import { type Offer, taka } from '../../lib/types';
import { answerOffer } from '../actions';

export const metadata: Metadata = { title: 'Offers' };
export default async function Offers() {
  const user = await need('/offers', 'supplier', 'seller'),
    offers = await api<Offer[]>('/offers'),
    seller = user.role === 'seller';
  return (
    <>
      <h1>{seller ? 'Stock offers' : 'My offers'}</h1>
      <p>
        {seller ? (
          'When you accept an offer, the pieces are added to your stock.'
        ) : (
          <>
            To make an offer, open a product <Link href="/">in the shop</Link>.
          </>
        )}
      </p>
      {!offers.length && <p className="empty">No offers yet.</p>}
      <ul className="orders">
        {offers.map((o) => (
          <li key={o.id}>
            <h2>
              {o.quantity} × {o.product.name}
            </h2>
            <p>
              {taka(o.price)} each, {taka(Math.round(o.price * 100 * o.quantity) / 100)} in total.{' '}
              {seller
                ? `From ${o.supplier.fullName}. You have ${o.product.stock} now.`
                : `To ${o.product.seller.fullName}.`}
            </p>
            {o.status !== 'Offered' || !seller ? (
              <p className="where">{o.status === 'Offered' ? 'Waiting for an answer' : o.status}</p>
            ) : (
              <div className="row">
                <Form
                  action={answerOffer.bind(null, o.id, 'Accepted')}
                  className="inline"
                  label={`Accept offer ${o.id}`}
                >
                  <Send>Accept</Send>
                </Form>
                <Form
                  action={answerOffer.bind(null, o.id, 'Declined')}
                  className="inline"
                  label={`Decline offer ${o.id}`}
                >
                  <Send quiet>Decline</Send>
                </Form>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
