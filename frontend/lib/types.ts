export type Role = 'admin' | 'seller' | 'buyer' | 'supplier';
export interface Person {
  id: string;
  fullName: string;
}
export interface User extends Person {
  email: string;
  phone: string;
  address: string;
  role: Role;
  status: 'pending' | 'active' | 'inactive';
  createdAt: string;
}
export const PICTURES = [
  'bag',
  'bottle',
  'brush',
  'soap',
  'basket',
  'cup',
  'plate',
  'notebook',
  'lamp',
  'plant',
  'cloth',
  'jar',
] as const;
export type Picture = (typeof PICTURES)[number];
export interface Category {
  id: number;
  name: string;
  description: string;
}
export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  description: string;
  madeOf: string;
  afterUse: string;
  picture: Picture;
  category: Category;
  seller: Person;
}
export interface Review {
  id: number;
  rating: number;
  comment: string;
  by: string;
}
export interface Paged<T> {
  data: T[];
  count: number;
  page: number;
  pages: number;
}
export interface Cart {
  items: {
    id: number;
    name: string;
    price: number;
    stock: number;
    picture: Picture;
    quantity: number;
    seller: Person;
  }[];
  total: number;
  ready: boolean;
}
export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export interface Order {
  id: number;
  buyer: Person;
  seller: Person;
  items: { id: number; name: string; picture: Picture; price: number; quantity: number }[];
  totalAmount: number;
  deliverTo: string;
  phone: string;
  status: OrderStatus;
  createdAt: string;
}
export interface Offer {
  id: number;
  quantity: number;
  price: number;
  status: 'Offered' | 'Accepted' | 'Declined';
  supplier: Person;
  product: { id: number; name: string; stock: number; seller: Person };
}
export const taka = (n: number) =>
  `৳${n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;
export const day = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  });
