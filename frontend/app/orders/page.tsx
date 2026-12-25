import type { Metadata } from 'next';
import Link from 'next/link';
import { Form, Send } from '../../components/form';
import { Picture } from '../../components/picture';
import { load, need } from '../../lib/api';
import { day, type Order, type OrderStatus, type Paged, taka } from '../../lib/types';
import { moveOrder } from '../actions';

export const metadata: Metadata = { title: 'Orders' };
const STEPS: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];
const WORDS: Record<OrderStatus, string> = {
  Pending: 'Waiting for the seller',
  Processing: 'Being packed',
  Shipped: 'On its way',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
};
const NEXT: Partial<Record<OrderStatus, [OrderStatus, string]>> = {
  Pending: ['Processing', 'Start packing'],
  Processing: ['Shipped', 'Mark as sent'],
  Shipped: ['Delivered', 'Mark as delivered and paid'],
};

export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; page?: string }>;
}) {
  const user = await need('/orders', 'buyer', 'seller', 'admin'),
    { new: fresh, page = '1' } = await searchParams;
  const orders = await load<Paged<Order>>(`/orders?page=${encodeURIComponent(page)}`);
  return (
    <>
      <h1>Orders</h1>
      {fresh && (
        <p className="done" role="status">
          Your order is placed. The seller has been told.
        </p>
      )}
      {!orders.count && <p className="empty">No orders yet.</p>}
      <ul className="orders">
        {orders.data.map((o) => {
          const next = NEXT[o.status],
            at = STEPS.indexOf(o.status);
          return (
            <li key={o.id}>
              <div className="order-head">
                <h2>Order {o.id}</h2>
                <p>
                  {day(o.createdAt)}, {taka(o.totalAmount)}
                </p>
              </div>
              <p className="where">{WORDS[o.status]}</p>
              {at >= 0 && (
                <div className="steps" aria-hidden="true">
                  {STEPS.map((s, i) => (
                    <span key={s} className={i <= at ? 'on' : ''} />
                  ))}
                </div>
              )}
              <ul className="items">
                {o.items.map((i) => (
                  <li key={i.id}>
                    <Picture name={i.picture} /> {i.quantity} × {i.name}, {taka(i.price)} each
                  </li>
                ))}
              </ul>
              <p className="small">
                {user.role !== 'buyer' && `Buyer: ${o.buyer.fullName}, ${o.phone}. `}
                {user.role !== 'seller' && `Seller: ${o.seller.fullName}. `}
                Deliver to: {o.deliverTo}
              </p>
              <div className="row">
                {user.role === 'seller' && next && (
                  <Form
                    action={moveOrder.bind(null, o.id, next[0])}
                    className="inline"
                    label={`Order ${o.id}`}
                  >
                    <Send>{next[1]}</Send>
                  </Form>
                )}
                {((user.role === 'buyer' && o.status === 'Pending') ||
                  (user.role === 'seller' && (o.status === 'Pending' || o.status === 'Processing'))) && (
                  <Form
                    action={moveOrder.bind(null, o.id, 'Cancelled')}
                    className="inline"
                    label={`Cancel order ${o.id}`}
                  >
                    <Send quiet>Cancel the order</Send>
                  </Form>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {orders.pages > 1 && (
        <nav className="pages" aria-label="Pages">
          {orders.page > 1 && <Link href={`/orders?page=${orders.page - 1}`}>Newer</Link>}
          <span>
            Page {orders.page} of {orders.pages}
          </span>
          {orders.page < orders.pages && <Link href={`/orders?page=${orders.page + 1}`}>Older</Link>}
        </nav>
      )}
    </>
  );
}
