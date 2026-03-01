import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { createAppAsyncThunk } from "@/store/with-types";
import { Product, ProductFilters } from "@/types";
import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ProductsState {
  products: Product[];
  filters: ProductFilters;
  status: "idle" | "pending" | "succeeded" | "failed";
  error?: string;
}

const initialFilters: ProductFilters = {
  category: null,
  minPrice: 0,
  maxPrice: 1000,
  sortBy: "name",
  searchQuery: "",
};

const initialState: ProductsState = {
  products: [],
  filters: initialFilters,
  status: "idle",
};

const fetchProducts = createAppAsyncThunk("products/fetch", async () => {
  const delay = Math.random() * 400 + 200;
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (delay < 250) {
    throw new Error("Failed to fetch products");
  }

  return MOCK_PRODUCTS;
});

const slice = createSlice({
  name: "products",
  initialState,
  reducers: {
    filterProductsByCategory: (
      state,
      action: PayloadAction<ProductFilters["category"]>,
    ) => {
      state.filters.category = action.payload;
    },
    filterProductsByPriceRange: (
      state,
      action: PayloadAction<Pick<ProductFilters, "minPrice" | "maxPrice">>,
    ) => {
      state.filters.minPrice = action.payload.minPrice;
      state.filters.maxPrice = action.payload.maxPrice;
    },
    filterProductsBySearchQuery: (
      state,
      action: PayloadAction<ProductFilters["searchQuery"]>,
    ) => {
      state.filters.searchQuery = action.payload;
    },
    sortProductsBy: (
      state,
      action: PayloadAction<ProductFilters["sortBy"]>,
    ) => {
      state.filters.sortBy = action.payload;
    },
    resetFilters: (state) => {
      state.filters = initialFilters;
    },
  },
  selectors: {
    selectProductsFilters: (state) => state.filters,
  },
  extraReducers: (builder) => {
    builder.addAsyncThunk(fetchProducts, {
      pending: (state) => {
        state.status = "pending";
      },
      fulfilled: (state, action) => {
        state.status = "succeeded";
        state.products = action.payload;
      },
      rejected: (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      },
    });
  },
});

export default slice.reducer;

export const {
  filterProductsByCategory,
  filterProductsByPriceRange,
  filterProductsBySearchQuery,
  sortProductsBy,
  resetFilters,
} = slice.actions;

export { fetchProducts };

export const { selectProductsFilters } = slice.selectors;

// Composite selector that applies all filters
export const selectProducts = createSelector(
  [
    (state: { products: ProductsState }) => state.products.products,
    (state: { products: ProductsState }) => state.products.filters,
  ],
  (products, filters) => {
    let result = [...products];

    // Apply category filter
    if (filters.category) {
      result = result.filter((p) => p.category === filters.category);
    }

    // Apply price range filter
    result = result.filter(
      (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice,
    );

    // Apply search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query),
      );
    }

    // Apply sorting
    switch (filters.sortBy) {
      case "price-asc":
        result = result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result = result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result = result.sort((a, b) => b.rating.rate - a.rating.rate);
        break;
      case "name":
        result = result.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return result;
  },
);
