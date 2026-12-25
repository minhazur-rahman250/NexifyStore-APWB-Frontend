import { saveProduct } from '../app/actions';
import { api } from '../lib/api';
import { type Category, PICTURES, type Product } from '../lib/types';
import { Choice, Field, Form, Send } from './form';

export async function ProductForm({ product: p }: { product?: Product }) {
  const categories = await api<Category[]>('/categories');
  return (
    <Form action={saveProduct.bind(null, p?.id ?? null)}>
      <Field label="Name" name="name" value={p?.name} maxLength={120} />
      <Field label="Price in taka" name="price" type="number" min={1} step="0.01" value={p?.price} />
      <Field label="Pieces in stock" name="stock" type="number" min={0} value={p?.stock} />
      <Choice
        label="Category"
        name="categoryId"
        value={p?.category.id}
        options={categories.map((c) => ({ value: c.id, label: c.name }))}
      />
      <Choice
        label="Drawing"
        name="picture"
        value={p?.picture}
        options={PICTURES.map((v) => ({ value: v, label: v[0]!.toUpperCase() + v.slice(1) }))}
      />
      <Field
        label="Made of"
        name="madeOf"
        value={p?.madeOf}
        maxLength={160}
        hint="Name every material, also the small parts."
      />
      <Field
        label="After use"
        name="afterUse"
        value={p?.afterUse}
        maxLength={160}
        hint="What should the buyer do when it is worn out?"
      />
      <Field label="Description" name="description" value={p?.description} long maxLength={2000} />
      <Send>{p ? 'Save the changes' : 'Put it in the shop'}</Send>
    </Form>
  );
}
