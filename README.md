# NexifyStore

![The shop: drawn products on coloured tiles, each with its price and what it is made of](docs/shop.png)

The web app of an online shop for eco-friendly products. Every product says what it is made of and what to do with it after use.

Built with Next.js, React and TypeScript. The API is in [NexifyStore-APWB-Backend](https://github.com/minhazur-rahman250/NexifyStore-APWB-Backend). The products and people are invented, and nothing real is sold.

![A product page with the price, the material, what to do after use, and reviews](docs/product.png)

## What you can do

- **Buyers** search, keep a cart, order with cash on delivery, follow the order and review what arrived.
- **Sellers** manage products, move orders from packing to delivery, and answer stock offers.
- **Suppliers** offer stock to sellers.
- **Administrators** approve sellers and suppliers, manage categories, and give a reason for every action.

## Run it

You need Node.js 22 or later. Start the API first: its [README](https://github.com/minhazur-rahman250/NexifyStore-APWB-Backend#try-it) shows how, and which sample accounts you can use. Then:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000.

## How it stays safe

- The browser never talks to the API. Pages and forms run on the web server, which adds the sign-in token itself.
- The token sits in a cookie that scripts cannot read and that other sites cannot send with a form.
- Each page allows only its own scripts, by a number that changes with every request.
- The API checks every request again. Hiding a button is never the only protection.

## Tests

Put the backend repository beside this one as `nexifystore-backend` and run `npm run build` in it. Then, in `frontend`:

```bash
npm run build
npm test
```

The tests start the real API with an empty database and use the shop in a browser: ordering, delivery, reviews, approval and stock offers. They also check accessibility on desktop and phone sizes.
