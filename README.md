# ContextShop

Redux Toolkit refactoring exercise

## What Is This?

A fully-functional e-commerce webapp built **entirely** with React Context API as state management solution.
It has 9 interconnected contexts, 15+ components consuming multiple contexts each,
and a **9-level deep** provider tree. Product data is generated with `faker.js` for
realistic catalog items, users, and reviews.

Your mission: **refactor every context into Redux Toolkit slices** while keeping
the app fully functional.

---

## Architecture Overview

### Data Layer

All data lives in `lib/mock-data.ts`, generated once at import time using
`@faker-js/faker` with a fixed seed for consistency:

- **30 products** across 5 categories (electronics, clothing, jewelry, bags, footwear)
  with real Unsplash images, faker-generated descriptions, prices, and ratings
- **3 mock user accounts**
- **Pre-seeded reviews** (0-4 per product) with ratings, titles, bodies, and helpful counts
- **8 featured products** (top-rated, used by the carousel)

This data is imported directly by the contexts at initialization. There is no server
state -- everything is client-side, which is exactly the domain Redux excels at.

### Contexts

All in `src/contexts/`. 9 total.

| Context | Depends On | Purpose |
| --- | --- | --- |
| `NotificationContext` | _none_ | Toast messages with auto-dismiss timers |
| `AuthContext` | _none_ | Login/logout with mock users from faker |
| `ProductsContext` | _none_ | Product catalog, filtering, sorting, search |
| `CartContext` | Notification | Shopping cart with quantities |
| `WishlistContext` | Notification, Auth | Saved items (requires login) |
| `CheckoutContext` | Notification, Auth, Cart | Multi-step checkout, order history |
| `ComparisonContext` | Notification | Side-by-side product comparison (max 3) |
| `RecentlyViewedContext` | Products | Tracks last 8 viewed products |
| `ReviewsContext` | Notification, Auth | Product reviews, ratings, helpful votes |

### Provider Nesting (in `AppProviders.tsx`)

```bash
NotificationProvider                  // Layer 1 -- base dependency
  AuthProvider                        // Layer 2
    ProductsProvider                  // Layer 3
      CartProvider                    // Layer 4
        WishlistProvider              // Layer 5
          CheckoutProvider            // Layer 6
            ComparisonProvider        // Layer 7
              RecentlyViewedProvider  // Layer 8
                ReviewsProvider       // Layer 9
                  {children}
```

**Order is critical.** Moving any provider breaks the app at runtime.

### Components That Consume Multiple Contexts

| Component | Contexts Used | Count |
| --- | --- | --- |
| `ProductDetailModal` | Cart, Wishlist, Comparison, RecentlyViewed, Reviews, Auth | 6 |
| `UserProfile` | Auth, Cart, Wishlist, Checkout, RecentlyViewed | 5 |
| `Header` | Auth, Cart, Wishlist, Products, Comparison | 5 |
| `ProductCard` | Cart, Wishlist, Comparison | 3 |
| `ComparisonModal` | Comparison, Cart, Wishlist | 3 |
| `QuickView` | Cart, Wishlist, Comparison | 3 |
| `CheckoutPanel` | Checkout, Cart, Auth | 3 |
| `FeaturedCarousel` | Cart, RecentlyViewed | 2 |
| `CartSidebar` | Cart, Checkout | 2 |
| `WishlistSidebar` | Wishlist, Cart | 2 |
| `RecentlyViewed` | RecentlyViewed, Cart | 2 |
| `ComparisonBar` | Comparison | 1 |
| `ProductGrid` | Products | 1 |
| `ProductFilters` | Products | 1 |
| `LoginModal` | Auth | 1 |
| `Notifications` | Notification | 1 |

---

## Refactoring Plan

Work through these phases **in order**. Each phase builds on the previous one.
Every phase ends with the app in a working state.

### Phase 1: Setup the Redux Store

**Goal:** Install Redux Toolkit, create an empty store, wrap the app.

1. Install dependencies: `@reduxjs/toolkit` and `react-redux`
2. Create `/store/index.ts` with `configureStore({ reducer: {} })`
3. Create `/store/hooks.ts` exporting typed `useAppSelector` and `useAppDispatch`
4. In `AppProviders.tsx`, wrap everything in `<Provider store={store}>` (keep the context providers for now)
5. **Verify:** App still works identically

### Store Architecture -- The Target Folder Structure

Before you write your first slice, set up the folder structure.
Every production Redux codebase follows a predictable layout. Yours should too.

```bash
/store/
  index.ts                  # configureStore, export store + RootState + AppDispatch types
  hooks.ts                  # Typed useAppSelector and useAppDispatch (used everywhere)
  /slices/
    notificationsSlice.ts   # Slice + selectors + thunks for notifications
    authSlice.ts            # Slice + selectors + thunks for auth
    productsSlice.ts        # Slice + selectors + thunks for products
    cartSlice.ts            # Slice + selectors + thunks for cart
    wishlistSlice.ts        # Slice + selectors + thunks for wishlist
    checkoutSlice.ts        # Slice + selectors + thunks for checkout/orders
    comparisonSlice.ts      # Slice + selectors for comparison
    recentlyViewedSlice.ts  # Slice + selectors for recently viewed
    reviewsSlice.ts         # Slice + selectors + thunks for reviews
```

**`store/index.ts`** -- the single source of truth for your store:

```ts
import { configureStore } from '@reduxjs/toolkit'
import notificationsReducer from './slices/notificationsSlice'
import authReducer from './slices/authSlice'
// ... import all reducers

export const store = configureStore({
  reducer: {
    notifications: notificationsReducer,
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    checkout: checkoutReducer,
    comparison: comparisonReducer,
    recentlyViewed: recentlyViewedReducer,
    reviews: reviewsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
```

**`store/hooks.ts`** -- typed hooks you use in _every_ component:

```ts
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from './index'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
```

**Why this matters:** Without typed hooks, every `useSelector` call needs
a manual type annotation: `useSelector((state: RootState) => state.cart.items)`.
With `useAppSelector`, TypeScript infers the state shape automatically.
This is not optional in production codebases -- it's the first thing reviewers
check.

**Slice file convention:** Each slice file exports three things:

```ts
// store/slices/cartSlice.ts

// 1. The slice (default export -- used by store/index.ts)
export default cartSlice.reducer

// 2. Actions (named exports -- used by components via dispatch)
export const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions

// 3. Selectors (named exports -- used by components via useAppSelector)
export const selectCartItems = (state: RootState) => state.cart.items
export const selectTotalPrice = createSelector(/* ... */)
```

This convention means every import in a component is predictable:

```ts
import { addItem, selectCartItems, selectTotalPrice } from '@/store/slices/cartSlice'
```

### Phase 2: Migrate the Leaf Contexts

Start with contexts that have **no cross-context dependencies**.
These are the simplest 1:1 conversions.

#### 2a. NotificationContext -> notificationsSlice

- Create `store/notificationsSlice.ts`
- State: `{ notifications: Notification[] }`
- Actions: `addNotification`, `removeNotification`, `clearAll`
- The auto-dismiss timer currently lives in the provider. Move it into a **thunk** that dispatches `addNotification`, then schedules `removeNotification` after 4 seconds
- Update `Notifications.tsx` to use `useAppSelector` + `useAppDispatch`
- **Do NOT remove NotificationContext yet** -- other contexts still import `useNotifications()`

#### 2b. AuthContext -> authSlice

- Create `store/authSlice.ts`
- Use `createAsyncThunk` for the `login` action (simulates API delay, looks up user from `MOCK_USERS`)
- State: `{ user, isLoading, error }`
- Update `LoginModal.tsx` to use the store

#### 2c. ProductsContext -> productsSlice

- Create `store/productsSlice.ts`
- Use `createAsyncThunk` for `fetchProducts` (loads `MOCK_PRODUCTS` with simulated delay)
- Move filter state into the same slice or a separate `filtersSlice`
- Create **memoized selectors** with `createSelector` for `filteredProducts` and `categories`
- Update `ProductFilters.tsx` and `ProductGrid.tsx`

### Phase 3: Migrate the Cross-Context Consumers

These contexts import hooks from other contexts. In Redux, they become
slices that read from the store via `getState()` inside thunks.

#### 3a. CartContext -> cartSlice

- State: `{ items: CartItem[] }`
- Actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`
- Create **`selectTotalItems`** and **`selectTotalPrice`** with `createSelector`
- `addToCart` currently calls `addNotification` (cross-context). Write a **thunk** that dispatches both `cartSlice.actions.addItem` and the notification thunk
- Update: `ProductCard`, `CartSidebar`, `QuickView`, `RecentlyViewed`, `WishlistSidebar`, `ComparisonModal`, `FeaturedCarousel`

#### 3b. WishlistContext -> wishlistSlice

- Same pattern as cart. Auth guard becomes a thunk that reads `state.auth.user` via `getState()`
- Update: `ProductCard`, `WishlistSidebar`, `QuickView`, `ProductDetailModal`, `ComparisonModal`

#### 3c. ComparisonContext -> comparisonSlice

- State: `{ slots: ComparisonSlot[], isModalOpen: boolean }`
- Max-3 check can live in the **reducer itself** (cleaner and testable)
- Update: `ProductCard`, `QuickView`, `ProductDetailModal`, `ComparisonBar`, `ComparisonModal`, `Header`

#### 3d. RecentlyViewedContext -> recentlyViewedSlice

- State: `{ entries: RecentlyViewedEntry[] }`
- `recentProducts` derived data becomes a memoized selector that reads from both `recentlyViewed` and `products` slices
- Update: `ProductDetailModal`, `RecentlyViewed`, `UserProfile`, `FeaturedCarousel`

#### 3e. CheckoutContext -> checkoutSlice

- The most complex migration. `placeOrder` is a thunk that:
  1. Reads `state.auth.user`
  2. Reads `state.cart.items` and computes total
  3. Dispatches `cartSlice.actions.clearCart()`
  4. Dispatches the notification thunk
  5. Manages `isProcessing` and `orders` state
- Update: `CartSidebar`, `CheckoutPanel`, `UserProfile`

#### 3f. ReviewsContext -> reviewsSlice

- State: `{ reviews: Review[] }` (initialized from `MOCK_REVIEWS`)
- Actions: `addReview`, `markHelpful`, `deleteReview`
- Auth guard for `addReview` via thunk with `getState()`
- Create selectors: `selectReviewsForProduct`, `selectAverageRating`, `selectReviewCount`
- Update: `ProductDetailModal`

### Phase 4: Memoized Selectors with createSelector

At this point every slice is working, but your components are likely full of
inline selector functions like:

```ts
const totalPrice = useAppSelector((state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
)
```

This recalculates on **every render**, even when the cart hasn't changed.
In production, this kills performance. The fix is `createSelector` from Reselect
(included in RTK).

**Refactor every piece of derived state** into a memoized selector inside its
slice file. Here's the complete map:

| Slice | Selector | Derives From | Used By |
| --- | --- | --- | --- |
| `cartSlice` | `selectCartItems` | `state.cart.items` | CartSidebar, Header, UserProfile, WishlistSidebar, ComparisonModal |
| `cartSlice` | `selectTotalItems` | `state.cart.items` | Header (badge count) |
| `cartSlice` | `selectTotalPrice` | `state.cart.items` | CartSidebar, CheckoutPanel |
| `cartSlice` | `selectIsInCart` | `state.cart.items` + `productId` arg | ProductCard, QuickView, ProductDetailModal |
| `productsSlice` | `selectFilteredProducts` | `state.products.items` + `state.products.filters` | ProductGrid |
| `productsSlice` | `selectCategories` | `state.products.items` | ProductFilters |
| `productsSlice` | `selectFeaturedProducts` | `state.products.items` (top 8 by rating) | FeaturedCarousel |
| `productsSlice` | `selectProductById` | `state.products.items` + `id` arg | ProductDetailModal, RecentlyViewed |
| `wishlistSlice` | `selectIsInWishlist` | `state.wishlist.items` + `productId` arg | ProductCard, QuickView, ProductDetailModal |
| `wishlistSlice` | `selectWishlistCount` | `state.wishlist.items` | Header, UserProfile |
| `recentlyViewedSlice` | `selectRecentProducts` | `state.recentlyViewed.entries` + `state.products.items` | RecentlyViewed, RecentlyViewedSidebar, UserProfile |
| `reviewsSlice` | `selectReviewsByProduct` | `state.reviews.reviews` + `productId` arg | ProductDetailModal |
| `reviewsSlice` | `selectAverageRating` | `state.reviews.reviews` + `productId` arg | ProductDetailModal, ProductCard |
| `reviewsSlice` | `selectReviewCount` | `state.reviews.reviews` + `productId` arg | ProductDetailModal |
| `checkoutSlice` | `selectOrderHistory` | `state.checkout.orders` | UserProfile |
| `checkoutSlice` | `selectOrderCount` | `state.checkout.orders` | UserProfile |
| `comparisonSlice` | `selectComparisonCount` | `state.comparison.slots` | Header, ComparisonBar |
| `comparisonSlice` | `selectIsInComparison` | `state.comparison.slots` + `productId` arg | ProductCard, QuickView, ProductDetailModal |

**Parameterized selectors** (the ones with "arg") deserve special attention.
You cannot pass arguments directly to `createSelector`. Use a selector factory:

```ts
// In the slice file:
export const makeSelectIsInCart = (productId: number) =>
  createSelector(
    (state: RootState) => state.cart.items,
    (items) => items.some((item) => item.id === productId)
  )

// In the component:
const selectIsInCart = useMemo(() => makeSelectIsInCart(product.id), [product.id])
const isInCart = useAppSelector(selectIsInCart)
```

The `useMemo` ensures each component instance gets its own memoized selector.
Without it, every ProductCard on the page would share one selector and thrash
the cache.

**How to verify your selectors work:** Open Redux DevTools, go to the "State"
tab, and trigger an action unrelated to the selector's input (e.g., add a
notification). Then check if the component re-rendered -- if your selector is
memoized correctly, it won't.

### Phase 5: Normalize Collections with createEntityAdapter

At this point your slices work and your selectors are memoized. But look at
the state shape of `productsSlice`, `cartSlice`, `reviewsSlice`, `wishlistSlice`,
`checkoutSlice` (orders), and `notificationsSlice`. They all store data as
**plain arrays**:

```ts
// You probably wrote something like this:
initialState: {
  items: [] as Product[],   // <-- plain array
  isLoading: false,
  error: null,
}
```

And every time you need to find one item, you linear-scan the whole array:

```ts
const product = state.items.find((p) => p.id === id)            // O(n)
const isInCart = state.items.some((item) => item.id === productId) // O(n)
state.items = state.items.filter((item) => item.id !== id)       // O(n)
```

With 30 products this works fine. With 3,000 it's a problem. `createEntityAdapter`
normalizes the array into a lookup table:

```ts
// { ids: [1, 2, 3, ...], entities: { 1: {...}, 2: {...}, 3: {...} } }
```

Now every lookup is O(1). RTK generates CRUD reducers (`addOne`, `addMany`,
`updateOne`, `removeOne`, `upsertOne`, `setAll`) and selectors (`selectAll`,
`selectById`, `selectIds`, `selectTotal`) automatically.

**Refactor these 6 slices** to use `createEntityAdapter`:

| Slice | Entity | ID Field | Custom `sortComparer` | Generated Selectors You'll Use |
| --- | --- | --- | --- | --- |
| `productsSlice` | `Product` | `id` | Optional: by rating desc | `selectAll` (grid), `selectById` (detail modal, recently viewed) |
| `cartSlice` | `CartItem` | `id` | _none_ | `selectAll` (sidebar), `selectById` (quantity check), `selectTotal` (badge) |
| `wishlistSlice` | `Product` | `id` | _none_ | `selectAll` (sidebar), `selectById` (toggle check) |
| `reviewsSlice` | `Review` | `id` | By `createdAt` desc | `selectAll` then filter by `productId` |
| `checkoutSlice` | `Order` | `id` | By `placedAt` desc | `selectAll` (order history) |
| `notificationsSlice` | `Notification` | `id` | _none_ | `selectAll` (toast display), used by `removeOne` for auto-dismiss |

**Do NOT use `createEntityAdapter` for these** -- the collections are too small
to benefit, and the extra abstraction would obscure the code:

| Slice | Why Not |
| --- | --- |
| `comparisonSlice` | Max 3 items. A plain array with `.filter()` is clearer. |
| `recentlyViewedSlice` | Max 8 entries. Order is by insertion time, not ID. |

**Example migration -- cartSlice before and after:**

Before (plain array):

```ts
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] as CartItem[] },
  reducers: {
    addItem: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find((i) => i.id === action.payload.id)
      if (existing) {
        existing.quantity += 1
      } else {
        state.items.push({ ...action.payload, quantity: 1 })
      }
    },
    removeItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((i) => i.id !== action.payload)
    },
    updateQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const item = state.items.find((i) => i.id === action.payload.id)
      if (item) item.quantity = action.payload.quantity
    },
    clearCart: (state) => {
      state.items = []
    },
  },
})
```

After (entity adapter):

```ts
const cartAdapter = createEntityAdapter<CartItem>()

const cartSlice = createSlice({
  name: 'cart',
  initialState: cartAdapter.getInitialState(),
  reducers: {
    addItem: (state, action: PayloadAction<CartItem>) => {
      const existing = state.entities[action.payload.id]
      if (existing) {
        cartAdapter.updateOne(state, {
          id: action.payload.id,
          changes: { quantity: existing.quantity + 1 },
        })
      } else {
        cartAdapter.addOne(state, { ...action.payload, quantity: 1 })
      }
    },
    removeItem: (state, action: PayloadAction<number>) => {
      cartAdapter.removeOne(state, action.payload)
    },
    updateQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      cartAdapter.updateOne(state, {
        id: action.payload.id,
        changes: { quantity: action.payload.quantity },
      })
    },
    clearCart: cartAdapter.removeAll,
  },
})

// Generated selectors -- scoped to the cart slice of state
export const {
  selectAll: selectCartItems,
  selectById: selectCartItemById,
  selectTotal: selectCartCount,
  selectIds: selectCartItemIds,
} = cartAdapter.getSelectors((state: RootState) => state.cart)
```

Notice: `selectCartItems` replaces your hand-written `(state) => state.cart.items`.
`selectCartItemById` replaces your `makeSelectIsInCart` factory. The adapter
generates them with built-in memoization.

**Your existing `createSelector` selectors from Phase 4 now compose on top
of adapter selectors** instead of raw state access:

```ts
// Before: hand-picking from the array
export const selectTotalPrice = createSelector(
  (state: RootState) => state.cart.items,
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
)

// After: composing on the adapter selector
export const selectTotalPrice = createSelector(
  selectCartItems,  // <-- adapter-generated, already memoized
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
)
```

**How to verify:** Your components should not change at all during this phase.
The selectors keep the same names and return the same shapes. Only the slice
internals change. If a component breaks, your selector interface leaked
implementation details -- fix the selector, not the component.

### Phase 6: Remove All Context Providers

Once every context has a Redux slice equivalent and every component
uses `useAppSelector`/`useAppDispatch`:

1. Delete every file in `/contexts/`
2. Simplify `AppProviders.tsx` to a single `<Provider store={store}>`
3. **Verify:** App works identically with zero Context usage

### Phase 7: Verify

Run through every feature manually:

- [ ] Products load and display with faker-generated data
- [ ] Featured carousel auto-rotates and links to products
- [ ] Search, category filter, price filter, sort all work
- [ ] Add/remove items in cart, quantity update
- [ ] Login with <alex@contextshop.com>, <sam@contextshop.com>, or <jordan@contextshop.com>
- [ ] Wishlist requires auth, add/remove/toggle
- [ ] "Move to Cart" from wishlist
- [ ] Checkout flow: shipping -> review -> place order -> confirmation
- [ ] Order appears in UserProfile history
- [ ] Product comparison: add up to 3, compare table, remove, clear
- [ ] Recently viewed: click product detail, see it appear
- [ ] Quick view popover with all actions
- [ ] Product reviews: read, write (when logged in), mark helpful
- [ ] Notifications appear and auto-dismiss
- [ ] ComparisonBar shows at bottom when products are added

---

## File Inventory

```bash
/lib/
  mock-data.ts                      # Faker-generated products, users, reviews (keep as-is)

/types/
  index.ts                          # Shared types (keep as-is)

/contexts/                          # 9 files to convert to slices
  AuthContext.tsx                   # -> store/authSlice.ts
  CartContext.tsx                   # -> store/cartSlice.ts
  CheckoutContext.tsx               # -> store/checkoutSlice.ts
  ComparisonContext.tsx             # -> store/comparisonSlice.ts
  NotificationContext.tsx           # -> store/notificationsSlice.ts
  ProductsContext.tsx               # -> store/productsSlice.ts
  RecentlyViewedContext.tsx         # -> store/recentlyViewedSlice.ts
  ReviewsContext.tsx                # -> store/reviewsSlice.ts
  WishlistContext.tsx               # -> store/wishlistSlice.ts

/components/                        # 16 files needing useSelector/useDispatch rewrites
  AppProviders.tsx                  # 9-level nesting -> single <Provider>
  ProductDetailModal.tsx            # 6 contexts
  UserProfile.tsx                   # 5 contexts
  Header.tsx                        # 5 contexts
  ProductCard.tsx                   # 3 contexts + child components
  ComparisonModal.tsx               # 3 contexts
  QuickView.tsx                     # 3 contexts
  CheckoutPanel.tsx                 # 3 contexts
  FeaturedCarousel.tsx              # 2 contexts
  CartSidebar.tsx                   # 2 contexts
  WishlistSidebar.tsx               # 2 contexts
  RecentlyViewed.tsx                # 2 contexts
  ComparisonBar.tsx                 # 1 context
  ProductGrid.tsx                   # 1 context
  ProductFilters.tsx                # 1 context
  LoginModal.tsx                    # 1 context
  Notifications.tsx                 # 1 context

/app/
  page.tsx                          # Page layout (minimal changes needed)
  layout.tsx                        # Root layout (no changes needed)
```

---

## Key RTK Concepts You Will Practice

| Concept | Where You'll Use It |
| --- | --- |
| `configureStore` | Phase 1 -- setting up the store |
| Store folder structure + typed hooks | Phase 1 -- `store/index.ts`, `store/hooks.ts` (used everywhere) |
| `createSlice` | Phase 2 and 3 -- every context becomes a slice |
| `createAsyncThunk` | Auth login, product fetch, order placement |
| Thunks with `getState()` | Cart add (notification), Wishlist toggle (auth check), Checkout place order, Review submit |
| `extraReducers` | Optional: cart `clearCart` when order is placed |
| `createSelector` (Reselect) | Phase 4 -- 18 selectors across 6 slices (see full table) |
| Selector factories + `useMemo` | Phase 4 -- parameterized selectors like `makeSelectIsInCart(productId)` |
| `createEntityAdapter` | Phase 5 -- 6 slices normalized (products, cart, wishlist, reviews, orders, notifications) |
| Adapter selectors (`selectAll`, `selectById`) | Phase 5 -- replace hand-written selectors, compose with `createSelector` |
| Adapter CRUD (`addOne`, `updateOne`, `removeOne`, `upsertOne`) | Phase 5 -- replace manual `.find()` / `.filter()` / `.push()` in reducers |
| `useAppSelector` / `useAppDispatch` | Every single component file |

---

## Tips

- **Work one slice at a time.** Keep the old context and the new slice running side by side until you've updated all consumers of that context.
- **Use Redux DevTools** from Phase 1 onward. Watching actions flow through the store is the best way to verify your work.
- **Don't over-engineer.** Every slice here uses the same basic patterns. The volume of files to touch is what makes this exercise valuable, not the complexity of any single slice.
- **The mock data module (`lib/mock-data.ts`) does not change.** It's just a data source -- your slices import from it the same way the contexts do.

---

## Part 2: The Shift to RTK Query -- Recognizing Server State

Once your Redux refactor is complete, take a step back and ask yourself a critical
question: **which slices in my store are actually managing data that belongs on a server?**

This is the single most important architectural question in modern frontend development.
Not all state is equal. Some state is **client-owned** (UI preferences, form inputs,
comparison selections) and some is **server-owned** (products, reviews, orders, user
sessions). You're currently managing both kinds with the same tool (`createSlice`), and
that has real consequences.

### The Two Kinds of State

**Client state** is data that is born and dies in the browser:

- Which products are in the comparison tray
- Whether the cart sidebar is open
- The current checkout step (shipping -> review -> confirmation)
- Filter and sort preferences
- Recently viewed product history
- Notification toasts

The browser is the **source of truth**. No other client needs this data.
`createSlice` is the perfect tool for it.

**Server state** is data that is _borrowed_ from a remote source:

- The product catalog
- User authentication sessions
- Product reviews
- Order history
- Wishlist (persisted across sessions/devices)
- Cart contents (persisted across sessions/devices)

A server is the **source of truth**. Your Redux store is just a local cache.
And caches have problems that `createSlice` was never designed to solve:
when to refetch, how to invalidate stale data, how to handle concurrent
mutations, how to deduplicate identical requests, how to show loading and
error states without boilerplate.

### Which Slices Should Migrate to RTK Query?

Here's the breakdown for this codebase. Study it carefully -- this exact
analysis is something you'll do on every production project.

#### Migrate to RTK Query (server state)

| Slice | Why | RTK Query Endpoint |
| --- | --- | --- |
| `productsSlice` | Product catalog comes from an API. You already have `createAsyncThunk` for fetching -- that's a sign this is server state masquerading as client state. | `getProducts` query, `getProductById` query |
| `reviewsSlice` | Reviews are shared across all users. Another user's review should appear without a page reload. Optimistic updates (adding a review appears instantly, rolls back on error) are a natural fit. | `getReviewsByProduct` query, `addReview` mutation, `markHelpful` mutation |
| `authSlice` | Session state is ultimately owned by the server. Token refresh, session validation, and user profile fetching are all cache-shaped problems. | `login` mutation, `logout` mutation, `getSession` query |
| `checkoutSlice` (order history only) | Placed orders are persisted server-side. The list of past orders should be a query, not manually managed state. The checkout _flow_ (current step, shipping form) stays client state. | `getOrders` query, `placeOrder` mutation |
| `wishlistSlice` | In a real app, wishlists persist across devices. This is server-owned data you cache locally. | `getWishlist` query, `addToWishlist` mutation, `removeFromWishlist` mutation |
| `cartSlice` | Same reasoning as wishlist -- a real cart syncs to the server for cross-device and abandoned-cart recovery. | `getCart` query, `addToCart` mutation, `updateQuantity` mutation, `removeFromCart` mutation |

#### Keep as createSlice (client state)

| Slice | Why |
| --- | --- |
| `notificationsSlice` | Toast messages are entirely ephemeral UI state. No server cares about them. |
| `comparisonSlice` | The comparison tray is a local UI tool. It has no persistence needs. |
| `recentlyViewedSlice` | Browsing history in this app is session-only. No API involved. |
| `filtersSlice` (if separated) | Filter/sort/search preferences are transient UI state. |
| `checkoutSlice` (flow state) | The current checkout step and shipping form data are UI-flow state, not server data. |

### Why This Matters

When you manage server state with `createSlice`, you end up writing the same
boilerplate in every slice:

```ts
// This pattern repeats in EVERY slice that touches an API:
const fetchProducts = createAsyncThunk('products/fetch', async () => { ... })

const productsSlice = createSlice({
  name: 'products',
  initialState: { items: [], isLoading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.isLoading = true })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.items = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
  }
})
```

That's 20+ lines of loading/error/success ceremony for _every API call_.
Multiply it by 6 slices, each with multiple async operations, and you have
hundreds of lines of repetitive infrastructure code.

RTK Query replaces all of that with:

```ts
const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Products', 'Reviews', 'Cart', 'Wishlist', 'Orders'],
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: () => '/products',
      providesTags: ['Products'],
    }),
    addReview: builder.mutation({
      query: (review) => ({ url: '/reviews', method: 'POST', body: review }),
      invalidatesTags: ['Reviews'],
    }),
  }),
})
```

You get loading states, error handling, caching, deduplication, automatic
refetching on tag invalidation, and optimistic updates -- all generated for you.

### How Client and Server State Coexist

The final architecture has **both** systems running side by side in one store:

```ts
const store = configureStore({
  reducer: {
    // Server state -- managed by RTK Query
    [api.reducerPath]: api.reducer,

    // Client state -- managed by createSlice
    notifications: notificationsReducer,
    comparison: comparisonReducer,
    recentlyViewed: recentlyViewedReducer,
    checkoutFlow: checkoutFlowReducer,  // just the UI flow, not orders
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
})
```

Components that need server data use `useGetProductsQuery()` instead of
`useAppSelector(selectProducts)`. Components that need client data keep
using `useAppSelector`. Many components will use both.

### Next Steps

If you want to continue this exercise into RTK Query territory:

1. **Build a real API layer.** Create Next.js Route Handlers (`app/api/products/route.ts`,
   etc.) backed by the same faker data in `lib/mock-data.ts`. The data source doesn't change;
   you're just moving the access point behind HTTP endpoints.

2. **Create `store/api.ts`** with `createApi` and define your base query pointing at `/api`.

3. **Migrate one slice at a time.** Start with `productsSlice` since it already has
   `createAsyncThunk` -- the migration path to a `builder.query` is the most obvious.

4. **Practice cache invalidation.** When a review is submitted via `addReview` mutation,
   the product's average rating display should update automatically via `invalidatesTags`.

5. **Practice optimistic updates.** When adding a product to the cart, the UI should
   update immediately via `onQueryStarted` and roll back if the API call fails.

6. **Split `checkoutSlice`** into two pieces: a `checkoutFlowSlice` (client state for
   UI steps) and `placeOrder` / `getOrders` as RTK Query mutations/queries.

### Future Improvements

Beyond RTK Query, here are architectural improvements worth exploring:

- **Persistence middleware:** Add `redux-persist` to save cart and wishlist to
  `localStorage` as a cache layer, so users don't lose their cart on page refresh.
  Note: this is _caching_ server state locally, not using localStorage _as_ the
  state manager -- the server remains the source of truth.

- **WebSocket integration:** RTK Query supports `onCacheEntryAdded` for streaming
  updates. Imagine product prices updating in real-time, or review counts ticking
  up as other users submit reviews.

- **Code splitting:** Use RTK Query's `injectEndpoints` to lazy-load endpoint
  definitions alongside the routes that need them, keeping your initial bundle small.

- **Error boundaries:** Integrate RTK Query's error states with React Error Boundaries
  for a unified error handling strategy.

- **Testing:** Write tests for your slices using the Redux Toolkit testing patterns.
  Reducers are pure functions -- they're the easiest part of any app to test.
  RTK Query endpoints can be tested with `setupServer` from MSW in a Node test
  environment (this _is_ the correct use case for MSW -- tests, not the app itself).

---

## Part 3: Project Architecture -- Where to Go After the Refactor

### Why the Current Structure Is Flat (on Purpose)

The starting codebase uses a flat structure:

```bash
/contexts/     9 files
/components/   16 files
/types/        1 file
/lib/          1 file
```

This is intentional. During the refactor, every context file maps 1:1 to a
slice file. You can open them side by side and translate. A flat layout keeps
the cognitive load on Redux, not on navigating folders.

But once the refactor is done, you'll have ~40+ files in a handful of flat
directories. At that scale, flat structure becomes a liability. You can't
tell which components belong to which domain, which slices are related, or
where to add new code.

### The Target: Feature-Based Architecture

The industry-standard approach for apps at this scale is **feature-based
grouping** (sometimes called "Bulletproof React" architecture). The core
principle: **code is organized by what it does, not by what it is.**

Instead of grouping all components together, all slices together, and all
types together, you group everything related to "cart" in one folder,
everything related to "products" in another, and so on.

Here's the proposed structure for ContextShop after the full refactor:

```bash
src/
  app/
    layout.tsx
    page.tsx
    globals.css
    api/                               # Route Handlers (if you do Part 2)
      products/route.ts
      reviews/route.ts
      cart/route.ts
      ...

  features/
    products/
      components/
        ProductCard.tsx
        ProductGrid.tsx
        ProductFilters.tsx
        ProductDetailModal.tsx
        FeaturedCarousel.tsx
        QuickView.tsx
      store/
        productsSlice.ts               # slice + selectors + thunks
      types.ts                         # Product, ProductFilters
      index.ts                         # public API barrel file

    cart/
      components/
        CartSidebar.tsx
        CheckoutPanel.tsx
      store/
        cartSlice.ts
        checkoutFlowSlice.ts           # UI-only checkout step state
      types.ts                         # CartItem, ShippingInfo, CheckoutStep, Order
      index.ts

    wishlist/
      components/
        WishlistSidebar.tsx
      store/
        wishlistSlice.ts
      index.ts

    auth/
      components/
        LoginModal.tsx
        UserProfile.tsx
      store/
        authSlice.ts
      types.ts                         # User
      index.ts

    reviews/
      components/
        (review UI lives inside ProductDetailModal,
         but a ReviewForm or ReviewList component could
         be extracted here as the feature grows)
      store/
        reviewsSlice.ts
      types.ts                         # Review
      index.ts

    comparison/
      components/
        ComparisonBar.tsx
        ComparisonModal.tsx
      store/
        comparisonSlice.ts
      types.ts                         # ComparisonSlot
      index.ts

    recently-viewed/
      components/
        RecentlyViewed.tsx
        RecentlyViewedSidebar.tsx
      store/
        recentlyViewedSlice.ts
      types.ts                         # RecentlyViewedEntry
      index.ts

    notifications/
      components/
        Notifications.tsx
      store/
        notificationsSlice.ts
      types.ts                         # Notification
      index.ts

  components/                          # Truly shared, cross-feature components
    Header.tsx
    AppProviders.tsx

  store/
    index.ts                           # configureStore, imports all feature slices
    hooks.ts                           # useAppSelector, useAppDispatch
    api.ts                             # RTK Query createApi (if you do Part 2)

  lib/
    mock-data.ts                       # Faker-generated seed data
    utils.ts                           # cn() and other shared utilities

  types/
    index.ts                           # Only truly global types (if any remain)
```

### The Rules Behind This Structure

**Rule 1: Every feature folder has an `index.ts` barrel file.**

This is the feature's **public API**. Other features can only import from it.

```ts
// features/cart/index.ts
export { CartSidebar } from './components/CartSidebar'
export { CheckoutPanel } from './components/CheckoutPanel'
export { addItem, removeItem, selectCartItems, selectTotalPrice } from './store/cartSlice'
export type { CartItem } from './types'
```

A component in `features/products/` imports from `@/features/cart`, never
from `@/features/cart/store/cartSlice` directly. This creates clear boundaries.
If cart's internal structure changes, only `cart/index.ts` updates -- no
other feature is affected.

**Rule 2: Cross-feature imports go through barrel files. Within-feature imports are direct.**

```ts
// features/products/components/ProductCard.tsx

// Cross-feature -- through the barrel
import { addItem, selectCartItems } from '@/features/cart'
import { toggleItem, selectIsInWishlist } from '@/features/wishlist'

// Within-feature -- direct import is fine
import { selectFilteredProducts } from '../store/productsSlice'
import type { Product } from '../types'
```

**Rule 3: `components/` at the root is for truly shared, cross-cutting components only.**

`Header.tsx` consumes 5+ features. It doesn't belong to any single domain.
`AppProviders.tsx` wraps the entire app. These live at the root `components/`
level.

If a component is used by only one feature, it lives inside that feature's
`components/` folder -- even if it's imported by a shared component. The
ownership is determined by **which domain the component's logic belongs to**,
not by who renders it.

**Rule 4: `store/` at the root only contains infrastructure.**

`store/index.ts` assembles the store by importing reducers from each feature.
`store/hooks.ts` provides typed hooks. `store/api.ts` defines the RTK Query
base. No slice logic lives at the root level.

```ts
// store/index.ts
import { productsReducer } from '@/features/products'
import { cartReducer } from '@/features/cart'
import { wishlistReducer } from '@/features/wishlist'
// ...

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    // ...
  },
})
```

**Rule 5: Types live close to their data.**

`Product` is defined in `features/products/types.ts`, not in a global
`types/index.ts`. `CartItem` is in `features/cart/types.ts`. If a type
is used across multiple features (like `Product` being used by cart,
wishlist, and comparison), it's still owned by the feature that defines
the entity -- other features import it through the barrel file.

The root `types/` directory only exists for types that truly don't belong
to any feature (rare in practice).

### Why Feature-Based Architecture Fits E-commerce

E-commerce apps have a property that makes feature-based architecture
particularly effective: **bounded domains with high cross-domain interaction.**

Each domain is distinct:

- Products: catalog, filtering, search, detail views
- Cart: line items, quantities, totals, persistence
- Checkout: shipping, payment, order placement
- Reviews: ratings, comments, moderation
- Wishlist: saved items, cross-device sync
- Auth: sessions, profiles, permissions

But they interact constantly: a product card touches cart, wishlist, and
comparison. A checkout flow reads cart and auth. Reviews are scoped to
products. This is exactly the pattern feature folders handle well -- each
domain owns its logic, and cross-domain communication happens through
well-defined public APIs (barrel files) and shared state (Redux store).

Contrast this with two alternatives:

**Flat structure** (what you have now): works up to ~20 files. Beyond that,
you spend more time searching for files than reading them. A new developer
joining the team has no idea which files are related.

**Type-based structure** (`/components/`, `/hooks/`, `/store/`, `/types/`):
looks organized but falls apart when you ask "where is cart?" and the answer
is "the component is in `/components/CartSidebar.tsx`, the slice is in
`/store/cartSlice.ts`, the types are in `/types/cart.ts`, and the hook is
in `/hooks/useCart.ts`." Four directories for one domain. Renaming a feature
means updating 4+ folders.

Feature-based structure answers "where is cart?" with one word: `features/cart/`.

### When NOT to Use Feature Folders

Feature-based architecture adds indirection. Don't use it when:

- **The app is small** (under ~15 files). The flat ContextShop structure
  was fine for 9 contexts and 16 components. The overhead of feature folders
  isn't worth it until the refactored app has 40+ files.
- **You're prototyping.** Feature boundaries aren't clear yet. Start flat,
  refactor into features once domains stabilize.
- **You're the only developer.** The primary benefit of barrel files is
  team communication. Solo developers can navigate flat structures by memory.

For ContextShop post-refactor, with 9 slices, 16 components, RTK Query
endpoints, and potentially tests -- feature folders are the right call.
