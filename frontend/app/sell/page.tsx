import type { Metadata } from 'next';
import Link from 'next/link';
import { Picture } from '../../components/picture';
import { load, need } from '../../lib/api';
import { type Paged, type Product, taka } from '../../lib/types';

export const metadata: Metadata = { title: 'My products' };
export default async function Sell({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await need('/sell', 'seller');
  const { page = '1' } = await searchParams,
    mine = await load<Paged<Product>>(`/products/mine?page=${encodeURIComponent(page)}`);
  return (
    <>
      <div className="title-row">
        <h1>My products</h1>
        <Link className="btn" href="/sell/new">
          Add a product
        </Link>
      </div>
      {!mine.count && <p className="empty">You have no products yet.</p>}
      <ul className="lines">
        {mine.data.map((p) => (
          <li key={p.id}>
            <Picture name={p.picture} />
            <div>
              <h2>
                <Link href={`/sell/${p.id}`}>{p.name}</Link>
              </h2>
              <p>
                {taka(p.price)}, {p.stock ? `${p.stock} in stock` : 'sold out'}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {mine.pages > 1 && (
        <nav className="pages" aria-label="Pages">
          {mine.page > 1 && <Link href={`/sell?page=${mine.page - 1}`}>Previous</Link>}
          <span>
            Page {mine.page} of {mine.pages}
          </span>
          {mine.page < mine.pages && <Link href={`/sell?page=${mine.page + 1}`}>Next</Link>}
        </nav>
      )}
    </>
  );
}
