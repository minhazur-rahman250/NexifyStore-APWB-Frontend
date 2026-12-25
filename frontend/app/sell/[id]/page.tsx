import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductForm } from '../../../components/product-form';
import { load, need } from '../../../lib/api';
import type { Product } from '../../../lib/types';
import { removeProduct } from '../../actions';

export const metadata: Metadata = { title: 'Change a product' };
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params,
    user = await need(`/sell/${id}`, 'seller'),
    product = await load<Product>(`/products/${encodeURIComponent(id)}`);
  if (product.seller.id !== user.id) notFound();
  return (
    <div className="narrow">
      <h1>{product.name}</h1>
      <ProductForm product={product} />
      <details>
        <summary>Remove it from the shop</summary>
        <p>Old orders keep their record. You cannot put it back, but you can add it again.</p>
        <form action={removeProduct.bind(null, product.id)}>
          <button className="btn danger">Remove {product.name}</button>
        </form>
      </details>
    </div>
  );
}
