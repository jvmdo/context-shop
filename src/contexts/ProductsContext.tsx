"use client";

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from "react";
import type { Product, ProductFilters } from "@/types";
import { MOCK_PRODUCTS } from "@/lib/mock-data";

interface ProductsState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  filters: ProductFilters;
}

type ProductsAction =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: Product[] }
  | { type: "FETCH_FAILURE"; payload: string }
  | { type: "SET_CATEGORY"; payload: string | null }
  | { type: "SET_PRICE_RANGE"; payload: { min: number; max: number } }
  | { type: "SET_SORT"; payload: ProductFilters["sortBy"] }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "RESET_FILTERS" };

const initialFilters: ProductFilters = {
  category: null,
  minPrice: 0,
  maxPrice: 1000,
  sortBy: "name",
  searchQuery: "",
};

const productsReducer = (
  state: ProductsState,
  action: ProductsAction
): ProductsState => {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };
    case "FETCH_SUCCESS":
      return { ...state, isLoading: false, products: action.payload };
    case "FETCH_FAILURE":
      return { ...state, isLoading: false, error: action.payload };
    case "SET_CATEGORY":
      return {
        ...state,
        filters: { ...state.filters, category: action.payload },
      };
    case "SET_PRICE_RANGE":
      return {
        ...state,
        filters: {
          ...state.filters,
          minPrice: action.payload.min,
          maxPrice: action.payload.max,
        },
      };
    case "SET_SORT":
      return {
        ...state,
        filters: { ...state.filters, sortBy: action.payload },
      };
    case "SET_SEARCH":
      return {
        ...state,
        filters: { ...state.filters, searchQuery: action.payload },
      };
    case "RESET_FILTERS":
      return { ...state, filters: initialFilters };
    default:
      return state;
  }
};

const initialState: ProductsState = {
  products: [],
  isLoading: false,
  error: null,
  filters: initialFilters,
};

interface ProductsContextType extends ProductsState {
  fetchProducts: () => Promise<void>;
  setCategory: (category: string | null) => void;
  setPriceRange: (min: number, max: number) => void;
  setSort: (sortBy: ProductFilters["sortBy"]) => void;
  setSearch: (query: string) => void;
  resetFilters: () => void;
  filteredProducts: Product[];
  categories: string[];
  getProductById: (id: number) => Product | undefined;
}

const ProductsContext = createContext<ProductsContextType | undefined>(
  undefined
);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(productsReducer, initialState);

  const fetchProducts = useCallback(async () => {
    dispatch({ type: "FETCH_START" });

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    try {
      dispatch({ type: "FETCH_SUCCESS", payload: MOCK_PRODUCTS });
    } catch {
      dispatch({ type: "FETCH_FAILURE", payload: "Failed to fetch products" });
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    let result = [...state.products];

    if (state.filters.category) {
      result = result.filter((p) => p.category === state.filters.category);
    }

    if (state.filters.searchQuery) {
      const query = state.filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    result = result.filter(
      (p) =>
        p.price >= state.filters.minPrice && p.price <= state.filters.maxPrice
    );

    switch (state.filters.sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating.rate - a.rating.rate);
        break;
      case "name":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return result;
  }, [state.products, state.filters]);

  const categories = useMemo(
    () => [...new Set(state.products.map((p) => p.category))],
    [state.products]
  );

  const setCategory = useCallback((category: string | null) => {
    dispatch({ type: "SET_CATEGORY", payload: category });
  }, []);

  const setPriceRange = useCallback((min: number, max: number) => {
    dispatch({ type: "SET_PRICE_RANGE", payload: { min, max } });
  }, []);

  const setSort = useCallback((sortBy: ProductFilters["sortBy"]) => {
    dispatch({ type: "SET_SORT", payload: sortBy });
  }, []);

  const setSearch = useCallback((query: string) => {
    dispatch({ type: "SET_SEARCH", payload: query });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: "RESET_FILTERS" });
  }, []);

  const getProductById = useCallback(
    (id: number) => state.products.find((p) => p.id === id),
    [state.products]
  );

  return (
    <ProductsContext.Provider
      value={{
        ...state,
        fetchProducts,
        setCategory,
        setPriceRange,
        setSort,
        setSearch,
        resetFilters,
        filteredProducts,
        categories,
        getProductById,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}
