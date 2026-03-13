"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_FEATURED_PRODUCTS } from "@/lib/mock-data";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cartItemAdded, selectIsInCart } from "@/store/slices/cart-slice";
import { selectAllProducts } from "@/store/slices/products-slice";
import { productViewed } from "@/store/slices/recently-viewed-slice";
import {
  reviewsForProductFetched,
  selectProductAverageRating,
  selectProductReviewsCount,
} from "@/store/slices/reviews-slice";
import type { Product } from "@/types";
import { createSelector } from "@reduxjs/toolkit";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  PlusCircle,
  ShoppingCart,
  Star,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ProductDetailModal } from "./ProductDetailModal";

const AUTOPLAY_INTERVAL = 4000;

const selectFeaturedProducts = createSelector(selectAllProducts, (products) => {
  return products.length > 0 ? products.slice(0, 8) : MOCK_FEATURED_PRODUCTS;
});

export function FeaturedCarousel() {
  const featured = useAppSelector(selectFeaturedProducts);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const goTo = useCallback(
    (index: number) => {
      setCurrentIndex(
        ((index % featured.length) + featured.length) % featured.length,
      );
      setProgress(0);
    },
    [featured.length],
  );

  const next = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const prev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);

  // Auto-slide with progress bar
  useEffect(() => {
    if (!isAutoPlaying) return;

    const tick = 50;
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (tick / AUTOPLAY_INTERVAL) * 100;
        if (next >= 100) {
          setCurrentIndex((i) => (i + 1) % featured.length);
          return 0;
        }
        return next;
      });
    }, tick);

    return () => clearInterval(timer);
  }, [isAutoPlaying, featured.length]);

  const current = featured[currentIndex];

  const visibleItems = [0, 1, 2].map(
    (offset) => featured[(currentIndex + offset) % featured.length],
  );

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">Featured</h2>
          <p className="text-sm text-muted-foreground">
            Top-rated picks this week
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setIsAutoPlaying((p) => !p)}
            aria-label={isAutoPlaying ? "Pause autoplay" : "Resume autoplay"}
          >
            {isAutoPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-transparent"
            onClick={() => {
              setIsAutoPlaying(false);
              prev();
            }}
            aria-label="Previous featured product"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 bg-transparent"
            onClick={() => {
              setIsAutoPlaying(false);
              next();
            }}
            aria-label="Next featured product"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Hero card */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl bg-card border border-border group">
          <ProductCard product={current} setDetailProduct={setDetailProduct} />

          {/* Autoplay progress bar */}
          {isAutoPlaying && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-border">
              <div
                className="h-full bg-accent transition-[width] ease-linear"
                style={{ width: `${progress}%`, transitionDuration: "50ms" }}
              />
            </div>
          )}
        </div>

        {/* Side stack */}
        <div className="hidden lg:flex flex-col gap-4">
          {visibleItems.slice(1, 3).map((product) => (
            <MiniProductCard
              key={product.id}
              product={product}
              setDetailProduct={setDetailProduct}
            />
          ))}
        </div>
      </div>

      {/* Dot indicators */}
      <div className="flex items-center justify-center gap-1.5 mt-4">
        {featured.map((_, i) => (
          <button
            key={featured[i].id}
            type="button"
            className={`h-1.5 rounded-full transition-all ${
              i === currentIndex
                ? "w-6 bg-accent"
                : "w-1.5 bg-border hover:bg-muted-foreground"
            }`}
            onClick={() => {
              setIsAutoPlaying(false);
              goTo(i);
            }}
            aria-label={`Go to featured product ${i + 1}`}
          />
        ))}
      </div>

      {/* Detail modal triggered from carousel cards */}
      <ProductDetailModal
        product={detailProduct}
        open={!!detailProduct}
        onOpenChange={(open) => {
          if (!open) setDetailProduct(null);
        }}
      />
    </section>
  );
}

interface ProductCardProps {
  product: Product;
  setDetailProduct: (product: Product) => void;
}

function ProductCard({ product, setDetailProduct }: ProductCardProps) {
  const productId = product.id;

  const dispatch = useAppDispatch();
  const rate = useAppSelector((state) =>
    selectProductAverageRating(state, productId),
  );
  const reviewsCount = useAppSelector((state) =>
    selectProductReviewsCount(state, productId),
  );
  const isInCart = useAppSelector((state) => selectIsInCart(state, productId));
  const productsStatus = useAppSelector((state) => state.products.status);

  const handleOpenDetail = (product: Product) => {
    dispatch(productViewed(productId));
    setDetailProduct(product);
  };

  useEffect(() => {
    if (productsStatus === "succeeded") {
      dispatch(reviewsForProductFetched(productId));
    }
  }, [productsStatus, productId]);

  return (
    <div className="flex flex-col sm:flex-row h-full">
      <button
        type="button"
        className="relative aspect-square sm:aspect-auto sm:w-1/2 bg-secondary cursor-pointer"
        onClick={() => handleOpenDetail(product)}
        aria-label={`View details for ${product.title}`}
      >
        <Image
          src={product.image || "/placeholder.svg"}
          alt={product.title}
          fill={true}
          loading="eager"
          className="object-cover p-6 group-hover:scale-105 transition-transform duration-500"
        />
        <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground capitalize">
          {product.category}
        </Badge>
      </button>
      <div className="flex flex-col justify-center p-6 sm:w-1/2">
        <div className="flex items-center gap-1 mb-2">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="text-sm font-medium text-foreground">
            {rate.toFixed(2)}
          </span>
          <span className="text-xs text-muted-foreground">{reviewsCount}</span>
        </div>
        <button
          type="button"
          className="text-left cursor-pointer"
          onClick={() => handleOpenDetail(product)}
        >
          <h3 className="text-xl font-bold text-foreground mb-2 text-balance hover:text-accent transition-colors">
            {product.title}
          </h3>
        </button>
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed mb-4">
          {product.description}
        </p>
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold text-accent">
            ${product.price.toFixed(2)}
          </span>
          <Button
            className={isInCart ? "bg-gray-600" : ""}
            onClick={() => {
              dispatch(cartItemAdded(product));
              dispatch(productViewed(product.id));
            }}
          >
            {isInCart ? (
              <PlusCircle className="h-4 w-4" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}

function MiniProductCard({ product, setDetailProduct }: ProductCardProps) {
  const productId = product.id;

  const dispatch = useAppDispatch();
  const rate = useAppSelector((state) =>
    selectProductAverageRating(state, productId),
  );
  const productsStatus = useAppSelector((state) => state.products.status);

  const handleOpenDetail = (product: Product) => {
    dispatch(productViewed(productId));
    setDetailProduct(product);
  };

  useEffect(() => {
    if (productsStatus === "succeeded") {
      dispatch(reviewsForProductFetched(productId));
    }
  }, [productsStatus, productId]);

  return (
    <button
      type="button"
      className="flex-1 flex items-center gap-4 rounded-xl bg-card border border-border p-4 hover:border-foreground/20 transition-colors cursor-pointer text-left"
      onClick={() => handleOpenDetail(product)}
    >
      <div className="relative h-20 w-20 rounded-lg bg-secondary overflow-hidden shrink-0">
        <Image
          src={product.image || "/placeholder.svg"}
          alt={product.title}
          fill
          className="object-cover p-2"
        />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-foreground line-clamp-2">
          {product.title}
        </h4>
        <div className="flex items-center gap-1 mt-1">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          <span className="text-xs text-muted-foreground">
            {rate.toFixed(2)}
          </span>
        </div>
        <span className="text-sm font-bold text-accent mt-1 block">
          ${product.price.toFixed(2)}
        </span>
      </div>
    </button>
  );
}
