/** Only a page of this shop. "//evil.example" and "/\evil.example" would leave it. */
export const safePath = (path: unknown) =>
  typeof path === 'string' && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(path) ? path : '/';
