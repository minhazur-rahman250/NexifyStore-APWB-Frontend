import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { Choice, Field, Form, Send } from '../../../components/form';
import { Picture } from '../../../components/picture';
import { api, load, me } from '../../../lib/api';
import { type Order, type Paged, type Product, type Review, taka } from '../../../lib/types';
import { offer, review, setQuantity } from '../../actions';

type Props = { params: Promise<{ id: string }> };
const find = cache((id: string) =>
  load<Product & { reviews: Review[] }>(`/products/${encodeURIComponent(id)}`),
);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).id);
  return { title: p.name, description: p.description };
}

export default async function ProductPage({ params }: Props) {
  const p = await find((await params).id),
    user = await me();
  const orders = user?.role === 'buyer' ? (await api<Paged<Order>>('/orders')).data : [];
  const delivered = orders.some((o) => o.status === 'Delivered' && o.items.some((i) => i.name === p.name));
  const average = p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length;
  return (
    <>
      <div className="product">
        <Picture name={p.picture} />
        <div className="about">
          <h1>{p.name}</h1>
          <p className="big-price">{taka(p.price)}</p>
          <p>{p.description}</p>
          <dl className="lifeline">
            <div>
              <dt>Made of</dt>
              <dd>{p.madeOf}</dd>
            </div>
            <div>
              <dt>After use</dt>
              <dd>{p.afterUse}</dd>
            </div>
          </dl>
          {!p.stock ? (
            <p className="note">Sold out</p>
          ) : !user ? (
            <Link className="btn" href={`/sign-in?next=/products/${p.id}`}>
              Sign in to buy
            </Link>
          ) : (
            user.role === 'buyer' && (
              <Form action={setQuantity.bind(null, p.id)} className="buy" label="Add to cart">
                <Field
                  label="How many"
                  name="quantity"
                  type="number"
                  min={1}
                  max={Math.min(99, p.stock)}
                  value={1}
                />
                <Send>Add to cart</Send>
              </Form>
            )
          )}
          <p className="small">
            Sold by {p.seller.fullName}. {p.stock > 0 && `${p.stock} in stock.`} Pay with cash when it
            arrives.
          </p>
        </div>
      </div>
      {user?.role === 'supplier' && (
        <section className="narrow">
          <h2>Offer stock to {p.seller.fullName}</h2>
          <Form action={offer.bind(null, p.id)}>
            <Field label="Pieces" name="quantity" type="number" min={1} />
            <Field label="Your price for each, in taka" name="price" type="number" min={1} step="0.01" />
            <Send>Send the offer</Send>
          </Form>
        </section>
      )}
      <section className="narrow">
        <h2>Reviews</h2>
        {p.reviews.length ? (
          <>
            <p>
              {average.toFixed(1)} out of 5, from {p.reviews.length}{' '}
              {p.reviews.length === 1 ? 'buyer' : 'buyers'}
            </p>
            <ul className="reviews">
              {p.reviews.map((r) => (
                <li key={r.id}>
                  <strong>
                    {r.by}, {r.rating} out of 5
                  </strong>
                  <p>{r.comment}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>No reviews yet. Buyers can write one after delivery.</p>
        )}
        {delivered && (
          <Form action={review.bind(null, p.id)} label="Your review">
            <Choice
              label="Your rating"
              name="rating"
              value={5}
              options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} out of 5` }))}
            />
            <Field label="Your review" name="comment" long maxLength={1000} />
            <Send>Save my review</Send>
          </Form>
        )}
      </section>
    </>
  );
}
