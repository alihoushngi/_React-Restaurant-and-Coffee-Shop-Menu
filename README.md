# Rayo Cafe Menu

Persian RTL cafe and restaurant menu built with React 19, TypeScript, Vite 8, and Tailwind CSS 4. Current version: **3.3.5**.

## Getting started

Use Node.js 22.18.0 (also required for the menu logic check).

```sh
npm ci
npm run dev
```

Development requests to `/api/data` are proxied to `https://rayocafe.ir` through Vite. Menu data comes from the backend API, not local JSON fixtures.

## Build and deployment

Production defaults to `/api/data` on the frontend's origin. To use a different API host, set the base before building, for example in a local `.env` file:

```dotenv
VITE_API_BASE=https://rayocafe.ir/api/data
```

```sh
npm run build
npm run preview
```

The production files are generated in `dist/`. Configure the host to serve `index.html` for client-side routes. The production API must allow requests from the deployed frontend origin when hosted on a different origin. Vite's development proxy does not run in production.

## Features

- Separate dine-in and delivery menus, category navigation, and availability rules.
- Persian RTL layout, responsive cards, square large images, and sticky menu navigation positioned 5px from the top after scrolling.
- Two-person, dietary, and vegetarian badges; dietary and vegetarian filters.
- Weekly popular items and recommended drinks, shown only when matching API items exist.
- Search bottom sheet with suggested items, search across all items, no result prices, and no automatic keyboard opening.
- Item details, variants, and local favorites/order quantities separated by menu mode.
- Recommended drinks inside item details, controlled by the item's category.

Favorites and quantities persist locally. They do not submit an order or process payment. The survey navigation control is currently disabled because no destination has been configured.

## API contract

Menu endpoints relative to the API base:

- `DineInCategory`
- `DineInItems`
- `DeliveryCategory`
- `DeliveryItems`

Feature flags activate only for the boolean value `true`; missing, null, and string values do not activate them.

| Field | Entity | Behavior |
| --- | --- | --- |
| `IsHide` | Item | Hide the item from menus, search, recommendations and resolved order selections when true. |
| `Enable` | Item | Keep unavailable items visible and disable adding when false. |
| `Variants` | Item | Options with `Id`, `Title`, `Price`; use the selected option ID and price. |
| `IsForTwo` | Item | Show the two-person badge. |
| `IsDietary` | Item | Show the dietary badge and include the item in the dietary filter. |
| `IsVegetarian` | Item | Show the vegetarian badge and include the item in the vegetarian filter. |
| `IsPopular` | Item | Include the item in the weekly popular section. |
| `IsRecommendedDrink` | Item | Include the item among recommended drinks. |
| `ShowInSearch` | Item | Suggest the item when the search query is empty. Typed queries search all items. |
| `SuggestDrink` | Category | Allow recommended drinks in details of items belonging to this category. |
| `DisplayType` | Category | Select the card layout described below. |

Category `DisplayType` values:

- `LargeImage`: large square image (also the fallback for missing or unknown values).
- `SmallImageLeft`: small image on the physical left.
- `NoImage`: no image.
- `FirstItemImage`: large image for the first item; remaining items have no image.

Hookah category `20` always uses one shared image (the first valid item image), followed by compact name/price/add rows at every viewport. Other categories retain their layouts. Category order follows the API; tea before milk drinks must be configured by the backend. Available cards omit the “قابل سفارش” label.

The detail recommendation section requires both `SuggestDrink === true` on the selected item's category and items with `IsRecommendedDrink === true` in the same menu mode. The selected item itself is excluded. Empty sections are omitted entirely. Per-food drink ID associations are not implemented.

## Product image delivery

Images load directly from their API URLs. Builds neither fetch nor bundle product photos; no image processing dependency or backend change is required. Native lazy loading and async decoding remain enabled; priority images load eagerly.

HTTPS production registers `menu-image-cache.js`. Only image URLs in the current menu snapshots are cached, with up to 64 photos. Each menu refresh syncs product IDs and URLs with the worker: when an item's URL changes, the old cached photo is removed unless another product still uses it. Other photos stay cached. URL query strings are part of the cache key. Original cross-origin photos can be cached without requiring CORS. Failed image loads evict their cached entry; storage restrictions fall back to normal network loading. API responses are never cached by this worker.

Changing a photo URL in the API requires no frontend build. Replacing the content at the same URL requires the backend to change the URL or add a version query (for example `?v=2`). Browser cache begins after the worker takes control; no offline app shell is installed.

```sh
node scripts/verify-image-delivery.mjs
```

## Project layout

```text
src/
  components/features/  Menu cards, filters, search, featured rails, item details
  components/layout/    Shared navigation
  components/ui/        Shared UI and category tabs
  hooks/                API queries, favorites, availability, modal behavior
  lib/menu/             Menu mapping, flag handling, layout helpers
  pages/                Application screens
  services/menu/        Menu API services
  types/                API and frontend menu types
scripts/
  verify-menu-logic.mjs  Runnable menu logic assertions
```

Local agent rules and BMAD specs live in `agent.md`, `.ai/`, and `docs/` (gitignored). Agents implement only after `approval: approved` on a spec’s `plan.md`.

## Validation

```sh
npm run lint
npm run build
node scripts/verify-menu-logic.mjs
node scripts/verify-api-variants.mjs
```

The logic check covers strict flags, badges, display types, filters, variants, featured-item deduplication, and search suggestions. It does not replace browser or live API testing.

## 3.3.1

Documents the API-backed menu, refreshed card/header/navigation design, search and dietary filters, conditional featured sections, and category-controlled detail drink recommendations. Synchronizes the package and lockfile versions.

## 3.3.5

Supports API product variants and hidden items, removes the available label, preserves compact hookah rows with one shared photo, and caches API image URLs in the browser with selective invalidation. Product photos are not bundled in the build.
