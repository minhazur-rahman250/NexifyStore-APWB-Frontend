import Link from 'next/link';
export default function NotFound() {
  return (
    <>
      <h1>This page is not here</h1>
      <p>The product may have been removed.</p>
      <Link className="btn" href="/">
        See the shop
      </Link>
    </>
  );
}
