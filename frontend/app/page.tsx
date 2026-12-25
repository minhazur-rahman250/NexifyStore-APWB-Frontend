import Link from 'next/link';
import { Picture } from '../components/picture';
import { api, load } from '../lib/api';
import { type Category, type Paged, type Product, taka } from '../lib/types';

type Search = { search?: string; category?: string; sort?: string; page?: string };
const pick = (s: Search) =>
  Object.entries(s).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== '');

export default async function Shop({ searchParams }: { searchParams: Promise<Search> }) {
  const { search, category, sort, page } = await searchParams;
  const now = { search, category, sort };
  const [products, categories] = await Promise.all([
    load<Paged<Product>>(`/products?${new URLSearchParams(pick({ ...now, page }))}`),
    api<Category[]>('/categories'),
  ]);
  const link = (change: Search) => `/?${new URLSearchParams(pick({ ...now, ...change }))}`;
  const chosen = categories.find((c) => String(c.id) === category);
  return (
    <>
      <div className="shop-head">
        <h1>
          {search
            ? `Results for “${search}”`
            : (chosen?.name ?? 'Things that go back to the earth, or back into use')}
        </h1>
        <form className="search" role="search">
          <label htmlFor="q">Search the shop</label>
          <div>
            <input
              id="q"
              name="search"
              type="search"
              defaultValue={search}
              maxLength={80}
              placeholder="jute, steel, soap"
            />
            <button className="btn">Search</button>
          </div>
        </form>
      </div>
      <div className="filters">
        <nav aria-label="Categories">
          <Link href={link({ category: '' })} aria-current={!category ? 'page' : undefined}>
            Everything
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={link({ category: String(c.id) })}
              aria-current={c === chosen ? 'page' : undefined}
            >
              {c.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Order of products">
          {[
            ['', 'Newest'],
            ['price-low', 'Lowest price'],
            ['price-high', 'Highest price'],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={link({ sort: value })}
              aria-current={(sort ?? '') === value ? 'true' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      {products.data.length ? (
        <ul className="grid">
          {products.data.map((p) => (
            <li key={p.id}>
              <Link href={`/products/${p.id}`} className="card">
                <Picture name={p.picture} />
                <h2>{p.name}</h2>
                <p className="price">{p.stock ? taka(p.price) : 'Sold out'}</p>
                <p className="life">{p.madeOf}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">
          Nothing matches. <Link href="/">See everything</Link>
        </p>
      )}
      {products.pages > 1 && (
        <nav className="pages" aria-label="Pages">
          {products.page > 1 && <Link href={link({ page: String(products.page - 1) })}>Previous</Link>}
          <span>
            Page {products.page} of {products.pages}
          </span>
          {products.page < products.pages && (
            <Link href={link({ page: String(products.page + 1) })}>Next</Link>
          )}
        </nav>
      )}
    </>
  );
}
