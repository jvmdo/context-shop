"use client";

import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchProducts,
  selectProducts,
  selectProductsFilters,
} from "@/store/slices/products-slice";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  PackageSearch,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "./ProductCard";

const ITEMS_PER_PAGE = 9;

export function ProductGrid() {
  const dispatch = useAppDispatch();
  const filteredProducts = useAppSelector(selectProducts);
  const filters = useAppSelector(selectProductsFilters);
  const productsStatus = useAppSelector((state) => state.products.status);
  const productsError = useAppSelector((state) => state.products.error);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchProducts());
  }, []);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );

  // Clamp if current page exceeds total after filter change
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    // Scroll to top of grid
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  // Generate page numbers to display
  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("ellipsis");
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  }, [totalPages, safePage]);

  if (productsStatus === "pending") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  if (productsStatus === "failed") {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-destructive/10 p-6 mb-4">
          <PackageSearch className="h-10 w-10 text-destructive" />
        </div>
        <p className="text-destructive font-medium">{productsError}</p>
        <p className="text-sm text-muted-foreground mt-1">Please try again</p>
        <button
          className="p-3 bg-black mt-4 w-20 text-lg text-white rounded-md"
          onClick={() => dispatch(fetchProducts())}
        >
          Retry
        </button>
      </div>
    );
  }

  if (filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-full bg-secondary p-6 mb-4">
          <PackageSearch className="h-10 w-10 text-muted-foreground" />
        </div>
        <p className="text-foreground font-medium">No products found</p>
        <p className="text-sm text-muted-foreground mt-1">
          Try adjusting your filters or search terms
        </p>
      </div>
    );
  }

  const startItem = (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(safePage * ITEMS_PER_PAGE, filteredProducts.length);

  return (
    <div>
      {/* Results count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          Showing {startItem}&#8211;{endItem} of {filteredProducts.length}{" "}
          product
          {filteredProducts.length !== 1 ? "s" : ""}
        </p>
        {totalPages > 1 && (
          <p className="text-sm text-muted-foreground">
            Page {safePage} of {totalPages}
          </p>
        )}
      </div>

      {/* Product grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Product pagination"
          className="flex items-center justify-center gap-1 mt-10"
        >
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 bg-transparent"
            onClick={() => goToPage(1)}
            disabled={safePage === 1}
            aria-label="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 bg-transparent"
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {pageNumbers.map((page, i) =>
            page === "ellipsis" ? (
              <span
                key={`ellipsis-${i}`}
                className="px-2 text-muted-foreground text-sm select-none"
                aria-hidden
              >
                ...
              </span>
            ) : (
              <Button
                key={page}
                variant={safePage === page ? "default" : "outline"}
                size="icon"
                className={`h-9 w-9 ${safePage !== page ? "bg-transparent" : ""}`}
                onClick={() => goToPage(page)}
                aria-label={`Page ${page}`}
                aria-current={safePage === page ? "page" : undefined}
              >
                {page}
              </Button>
            ),
          )}

          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 bg-transparent"
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage === totalPages}
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 bg-transparent"
            onClick={() => goToPage(totalPages)}
            disabled={safePage === totalPages}
            aria-label="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}
