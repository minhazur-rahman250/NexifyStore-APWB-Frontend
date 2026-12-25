import type { Metadata } from 'next';
import { ProductForm } from '../../../components/product-form';
import { need } from '../../../lib/api';

export const metadata: Metadata = { title: 'Add a product' };
export default async function NewProduct() {
  await need('/sell/new', 'seller');
  return (
    <div className="narrow">
      <h1>Add a product</h1>
      <ProductForm />
    </div>
  );
}
