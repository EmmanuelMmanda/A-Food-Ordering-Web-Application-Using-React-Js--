# Foody setup and checks

[Return to the project](../README.md) · [Desktop checkout](screens/1440-delivery.png)

## Menu and delivery

By default the application runs locally with a two-item menu. Testing the delivery form in Preview never writes a record. When configured, the browser uses the supplied Firebase Realtime Database and sends the following requests:

| Request | Data | What the customer sees |
| --- | --- | --- |
| GET /meals.json | Object keyed by meal ID. Each meal has a text description (`desc`), positive `price` in shillings and optional `img` URL. | Meal list, unavailable notice or retry. |
| POST /orders.json | `fullname`, `phone`, `address` and `mealsData` from the cart. | A reference only after the server returns a nonempty `name`. |

A receipt means the system recorded a request. It is not confirmation from a restaurant. A refusal keeps the cart available for correction. If the response is lost, the server may already have the order. **Check with the restaurant before retrying.** The cart blocks immediate resubmission, not duplicate requests across devices or page reloads.

Do not relax database rules to make a request work. Before accepting customer information, provide a trusted endpoint with access controls, authoritative menu and price validation, privacy controls, rate limiting and idempotent order creation. Keep customer addresses out of public reads and logs. This repository does not provision a backend.

## Browser regression checks

After [installing dependencies](../README.md), use Python 3 with Playwright and Chromium. The test script intercepts all network requests. It never needs a real project or credentials. Run the following in a POSIX shell with no database setting in your environment files:

```sh
python -m pip install playwright
python -m playwright install chromium
npm run build
python review/check.py build --preview
REACT_APP_FIREBASE_DATABASE_URL=https://foody-review-only.firebaseio.com npm run build
python review/check.py build
REACT_APP_FIREBASE_DATABASE_URL=https://invalid.example.com npm run build
python review/check.py build --preview
```

The test hostname is an intercepted fixture, not a service. Never publish a test-configured bundle. Remove test variables and rebuild the intended configuration before sharing. Set `CHROMIUM` to a compatible local executable if needed.

Checks cover 320, 390, 680, 768, 844 and 1440 px widths, including landscape. They exercise empty and populated carts, removal, retained delivery details, error recovery, totals, touch targets and font loading. The connected build also checks empty menus, rejected requests, repeated submission, lost responses, missing order IDs and confirmed requests. These checks do not establish physical device behavior or live Firebase acceptance.
