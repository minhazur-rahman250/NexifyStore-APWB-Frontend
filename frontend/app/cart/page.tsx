import type { Metadata } from 'next';
import Link from 'next/link';
import { Field, Form, Send } from '../../components/form';
import { Picture } from '../../components/picture';
import { api, need } from '../../lib/api';
import { type Cart, taka } from '../../lib/types';
import { checkout, setQuantity, takeOut } from '../actions';

export const metadata: Metadata = { title: 'Cart' };
export default async function CartPage() {
  const user = await need('/cart', 'buyer'),
    cart = await api<Cart>('/cart');
  if (!cart.items.length)
    return (
      <>
        <h1>Your cart is empty</h1>
        <Link className="btn" href="/">
          See the shop
        </Link>
      </>
    );
  const sellers = new Set(cart.items.map((i) => i.seller.id)).size;
  return (
    <>
      <h1>Your cart</h1>
      <div className="split">
        <ul className="lines">
          {cart.items.map((i) => (
            <li key={i.id}>
              <Picture name={i.picture} />
              <div>
                <h2>
                  <Link href={`/products/${i.id}`}>{i.name}</Link>
                </h2>
                <p>
                  {taka(i.price)} each, from {i.seller.fullName}
                </p>
                {i.stock < i.quantity && (
                  <p className="error">
                    {i.stock
                      ? `Only ${i.stock} left. Change the number.`
                      : 'Sold out. Remove it to order the rest.'}
                  </p>
                )}
                <div className="row">
                  <Form action={setQuantity.bind(null, i.id)} className="buy" label={`Number of ${i.name}`}>
                    <Field
                      label="How many"
                      name="quantity"
                      type="number"
                      min={1}
                      max={99}
                      value={i.quantity}
                    />
                    <Send quiet>Change</Send>
                  </Form>
                  <form action={takeOut.bind(null, i.id)}>
                    <button className="link" aria-label={`Remove ${i.name}`}>
                      Remove
                    </button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <section className="pay">
          <h2>{taka(cart.total)}</h2>
          <p>
            Pay with cash when it arrives.
            {sellers > 1 && ` These things come from ${sellers} sellers, so you get ${sellers} parcels.`}
          </p>
          {cart.ready ? (
            <Form action={checkout}>
              <Field label="Deliver to" name="address" value={user.address} autoComplete="street-address" />
              <Field
                label="Phone for the driver"
                name="phone"
                type="tel"
                value={user.phone}
                autoComplete="tel"
              />
              <Send>Place the order</Send>
            </Form>
          ) : (
            <p className="note">Change or remove the marked products first.</p>
          )}
        </section>
      </div>
    </>
  );
}
