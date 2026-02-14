import { AppProviders } from "@/components/AppProviders";
import { Header } from "@/components/Header";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { ProductFilters } from "@/components/ProductFilters";
import { ProductGrid } from "@/components/ProductGrid";
import { Notifications } from "@/components/Notifications";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { ComparisonBar } from "@/components/ComparisonBar";

export default function HomePage() {
  return (
    <AppProviders>
      <div className="min-h-screen bg-background pb-20">
        <Header />

        <main className="mx-auto max-w-7xl px-4 py-8">
          {/* Featured Items Carousel */}
          <FeaturedCarousel />

          {/* Main Content: Filters + Recently Viewed + Product Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-10">
            <aside className="lg:col-span-1">
              <div className="sticky top-24">
                <ProductFilters />
                <RecentlyViewed />
              </div>
            </aside>

            <div className="lg:col-span-3">
              <ProductGrid />
            </div>
          </div>
        </main>

        {/* Floating elements */}
        <Notifications />
        <ComparisonBar />
      </div>
    </AppProviders>
  );
}
