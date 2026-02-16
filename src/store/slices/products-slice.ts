import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { Product, ProductFilters } from "@/types";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ProductsState {
  products: Product[];
  fetchedProducts: Product[];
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
  fetchedProducts: [],
  filters: initialFilters,
  status: "idle",
};

const fetchProducts = createAsyncThunk("products/fetch", async () => {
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
      state.products = state.fetchedProducts.filter(
        (p) => p.category === action.payload,
      );
    },
    filterProductsByPriceRange: (
      state,
      action: PayloadAction<Pick<ProductFilters, "minPrice" | "maxPrice">>,
    ) => {
      state.filters.minPrice = action.payload.minPrice;
      state.filters.maxPrice = action.payload.maxPrice;
      state.products = state.fetchedProducts.filter(
        (p) =>
          p.price >= state.filters.minPrice &&
          p.price <= state.filters.maxPrice,
      );
    },
    filterProductsBySearchQuery: (
      state,
      action: PayloadAction<ProductFilters["searchQuery"]>,
    ) => {
      const query = action.payload.toLowerCase();

      state.filters.searchQuery = action.payload;
      state.products = state.fetchedProducts.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query),
      );
    },
    sortProductsBy: (
      state,
      action: PayloadAction<ProductFilters["sortBy"]>,
    ) => {
      state.filters.sortBy = action.payload;

      switch (action.payload) {
        case "price-asc":
          state.products = state.fetchedProducts.sort(
            (a, b) => a.price - b.price,
          );
          break;
        case "price-desc":
          state.products = state.fetchedProducts.sort(
            (a, b) => b.price - a.price,
          );
          break;
        case "rating":
          state.products = state.fetchedProducts.sort(
            (a, b) => b.rating.rate - a.rating.rate,
          );
          break;
        case "name":
          state.products = state.fetchedProducts.sort((a, b) =>
            a.title.localeCompare(b.title),
          );
          break;
      }
    },
    resetFilters: (state) => {
      state.filters = initialFilters;
      state.products = state.fetchedProducts;
    },
  },
  selectors: {
    selectProducts: (state) => state.products,
    selectProductsStatus: (state) => state.status,
    selectProductsError: (state) => state.error,
    selectProductsFilters: (state) => state.filters,
    selectCategories: (state) =>
      Array.from(new Set(state.fetchedProducts.map((p) => p.category))),
    selectProductById: (state, id: number) =>
      state.fetchedProducts.find((p) => p.id === id),
    selectRecentlyViewedProducts: (state, ids: number[]) =>
      ids
        .map((id) => state.fetchedProducts.find((p) => p.id === id))
        .filter((p) => p !== undefined),
  },
  extraReducers: (builder) => {
    builder.addAsyncThunk(fetchProducts, {
      pending: (state) => {
        state.status = "pending";
      },
      fulfilled: (state, action) => {
        state.status = "succeeded";
        state.fetchedProducts = action.payload;
        state.products = action.payload;
      },
      rejected: (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      },
    });
  },
});

// const selectRecentProducts = createSelector(
//   (state: RootState) => state.products.fetchedProducts,
//   selectRecentlyViewedProductsIds, // TODO: TBD
//   (products, ids) =>
//     ids
//       .map((id) => state.fetchedProducts.find((p) => p.id === id))
//       .filter((p) => p !== undefined),
// );

export default slice.reducer;

export const {
  filterProductsByCategory,
  filterProductsByPriceRange,
  filterProductsBySearchQuery,
  sortProductsBy,
  resetFilters,
} = slice.actions;

export const {
  selectProducts,
  selectProductsStatus,
  selectProductsError,
  selectProductsFilters,
  selectCategories,
  selectProductById,
  selectRecentlyViewedProducts,
} = slice.selectors;

export { fetchProducts };
