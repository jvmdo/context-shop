export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
}

export interface User {
  id: number;
  email: string;
  username: string;
  name: {
    firstname: string;
    lastname: string;
  };
}

export interface Notification {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
  timestamp: number;
}

// Filter state for products
export interface ProductFilters {
  category: string | null;
  minPrice: number;
  maxPrice: number;
  sortBy: "price-asc" | "price-desc" | "rating" | "name";
  searchQuery: string;
}

// Recently viewed entry (product id + timestamp)
export interface RecentlyViewedEntry {
  productId: number;
  viewedAt: number;
}

// Checkout shipping info
export interface ShippingInfo {
  fullName: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
}

// Checkout state machine steps
export type CheckoutStep = "idle" | "shipping" | "review" | "confirmation";

// Order placed after checkout
export interface Order {
  id: string;
  items: CartItem[];
  shipping: ShippingInfo;
  total: number;
  placedAt: number;
}

// Comparison slot
export interface ComparisonSlot {
  product: Product;
  addedAt: number;
}

// Product review
export interface Review {
  id: string;
  productId: number;
  userId: number;
  username: string;
  rating: number;
  title: string;
  body: string;
  createdAt: number;
  helpful: number;
}

export interface CreateReview extends Pick<
  Review,
  "productId" | "rating" | "body" | "title"
> {}
