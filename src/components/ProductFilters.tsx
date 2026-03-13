"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RootState } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  filterProductsByCategory,
  filterProductsByPriceRange,
  resetFilters,
  selectProductsFilters,
  sortProductsBy,
} from "@/store/slices/products-slice";
import type { ProductFilters } from "@/types";
import { createSelector } from "@reduxjs/toolkit";
import { X } from "lucide-react";

const selectProductsCategories = createSelector(
  (state: RootState) => state.products.entities,
  (productEntities) => {
    const products = Object.values(productEntities);
    return Array.from(new Set(products.map((p) => p.category)));
  },
);

export function ProductFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectProductsFilters);
  const categories = useAppSelector(selectProductsCategories);

  const hasActiveFilters =
    filters.category !== null ||
    filters.minPrice > 0 ||
    filters.maxPrice < 1000 ||
    filters.sortBy !== "name";

  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-lg text-foreground">Filters</h2>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch(resetFilters())}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Reset
          </Button>
        )}
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-sm font-medium">Category</Label>
          <Select
            value={filters.category || "all"}
            onValueChange={(value) =>
              dispatch(filterProductsByCategory(value === "all" ? null : value))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat} className="capitalize">
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Price Range</Label>
            <span className="text-sm text-muted-foreground">
              ${filters.minPrice} - ${filters.maxPrice}
            </span>
          </div>
          <Slider
            min={0}
            max={1000}
            step={10}
            value={[filters.minPrice, filters.maxPrice]}
            onValueChange={([minPrice, maxPrice]) =>
              dispatch(filterProductsByPriceRange({ minPrice, maxPrice }))
            }
            className="py-2"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">Sort By</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value: ProductFilters["sortBy"]) => {
              dispatch(sortProductsBy(value));
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name (A-Z)</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
