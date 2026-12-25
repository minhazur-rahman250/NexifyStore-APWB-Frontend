'use client';
export default function Problem({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>The shop does not answer</h1>
      <p>Your cart and orders are safe. Try again in a minute.</p>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </>
  );
}
