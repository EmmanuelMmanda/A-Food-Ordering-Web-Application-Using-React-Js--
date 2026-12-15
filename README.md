# Foody

Choose meals, check the total in Tanzanian shillings and enter delivery details. The cart follows you back to the menu, so changing a quantity doesn’t erase your address.

| Choose a meal | Check the order |
| --- | --- |
| <img src="docs/screens/390-menu.png" alt="Menu with quantities and running total" width="320"> | <img src="docs/screens/390-delivery.png" alt="Cart with two dishes and delivery form" width="320"> |

Actual React screens with the local preview menu. [Desktop checkout](docs/screens/1440-delivery.png) · [Earlier menu](src/Assets/food%20order.png) · [Earlier cart](src/Assets/cart.png)

## Run locally

Use Node.js 24 and npm 11, the versions used for this review. From the project directory:

```sh
npm install --ignore-scripts --legacy-peer-deps --no-package-lock
npm install --ignore-scripts --no-package-lock --no-save ajv@8
npm start
```

Open [localhost:3000](http://localhost:3000). No Firebase account is needed. The **Preview** label means the menu is local, the form uses test details and no order is sent. Reloading clears the cart and the form. For a static build, run `npm run build` and serve the `build/` folder at the site root.

Try two chapati meals and one rice meal. The total should be **TSh 8,000**. Open the cart, enter test details and go back to edit quantities. Confirming the form checks your entries without contacting a restaurant.

## Connect your own menu

Only configure a database you control. Put its public HTTPS Realtime Database origin in a local `.env.local` file under `REACT_APP_FIREBASE_DATABASE_URL`, then restart or rebuild. Supply only a bare origin ending in `.firebaseio.com` or `.firebasedatabase.app`. Missing or invalid settings leave the app in Preview. **Never put tokens, passwords or keys here.** React includes build settings in the browser bundle.

[Database format, delivery outcomes and test instructions](docs/OPERATIONS.md)

## How the app fits together

- [Entry point](src/index.js) connects the same interface to a [local menu](src/preview.js) or the [REST service](src/api.js).
- [Cart state](src/store/CartProvider.js) keeps quantities, item count and totals together.
- [Checkout](src/components/Cart/Cart.js) keeps entered details during corrections and separates refusal from uncertain delivery.
- [Figtree](public/OFL-Figtree.txt) is bundled for local rendering.

This web project does not take payments or confirm fulfillment. The connected path needs server-side authorization, price checks and duplicate-order protection before handling customer data.
