import type { Product, User } from "@/types";
import { faker } from "@faker-js/faker";

// Seed faker for consistent data across renders
faker.seed(42);

// ---------------------
// Product categories with realistic image URLs
// ---------------------
const CATEGORIES = [
  "electronics",
  "clothing",
  "jewelry",
  "bags",
  "footwear",
] as const;

const PRODUCT_TEMPLATES: Record<
  string,
  { names: string[]; priceRange: [number, number]; images: string[] }
> = {
  electronics: {
    names: [
      "Wireless Noise-Cancelling Headphones",
      "Portable Bluetooth Speaker",
      "4K Ultra HD Smart Monitor",
      "Mechanical Keyboard RGB",
      "USB-C Docking Station",
      "Fitness Smartwatch Pro",
      "True Wireless Earbuds",
      "Portable SSD 1TB",
    ],
    priceRange: [29.99, 999.99],
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=400&h=400&fit=crop",
    ],
  },
  clothing: {
    names: [
      "Premium Cotton Crewneck Tee",
      "Slim Fit Chino Trousers",
      "Lightweight Down Jacket",
      "Merino Wool Sweater",
      "Relaxed Linen Shirt",
      "Stretch Denim Jeans",
    ],
    priceRange: [19.99, 189.99],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1565532070333-43edd7d75c90?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop",
    ],
  },
  jewelry: {
    names: [
      "Sterling Silver Chain Necklace",
      "Gold-Plated Hoop Earrings",
      "Minimalist Cuff Bracelet",
      "Diamond Accent Pendant",
      "Titanium Band Ring",
      "Pearl Drop Earrings",
    ],
    priceRange: [24.99, 499.99],
    images: [
      "https://images.unsplash.com/photo-1762337383919-48960708e814?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=400&h=400&fit=crop",
    ],
  },
  bags: {
    names: [
      "Everyday Canvas Backpack",
      "Leather Messenger Bag",
      "Waterproof Duffel Bag",
      "Compact Crossbody Sling",
      "Roll-Top Commuter Pack",
      "Weekender Travel Bag",
    ],
    priceRange: [39.99, 249.99],
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1547949003-9792a18a2601?w=400&h=400&fit=crop",
    ],
  },
  footwear: {
    names: [
      "Classic Leather Sneakers",
      "Minimalist Running Shoes",
      "Suede Chelsea Boots",
      "Canvas High-Tops",
      "Slip-On Loafers",
      "Trail Hiking Boots",
    ],
    priceRange: [49.99, 299.99],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop",
      "https://plus.unsplash.com/premium_photo-1729104895462-a5fb819542b1?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=400&h=400&fit=crop",
      "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=400&h=400&fit=crop",
    ],
  },
};

// ---------------------
// Generate products
// ---------------------
function generateProducts(count: number): Product[] {
  const products: Product[] = [];
  let id = 1;

  for (const category of CATEGORIES) {
    const template = PRODUCT_TEMPLATES[category];
    const perCategory = Math.ceil(count / CATEGORIES.length);

    for (let i = 0; i < perCategory && products.length < count; i++) {
      const nameIndex = i % template.names.length;
      const imageIndex = i % template.images.length;
      const [minPrice, maxPrice] = template.priceRange;

      products.push({
        id: id++,
        title: template.names[nameIndex],
        price: Number.parseFloat(
          faker.commerce.price({ min: minPrice, max: maxPrice }),
        ),
        description: faker.commerce.productDescription(),
        category,
        image: template.images[imageIndex],
        rating: {
          rate: Number.parseFloat(
            faker.number
              .float({ min: 1.5, max: 5, fractionDigits: 1 })
              .toFixed(1),
          ),
          count: faker.number.int({ min: 12, max: 850 }),
        },
      });
    }
  }

  // Shuffle for variety
  return products.sort(() => faker.number.float() - 0.5);
}

// ---------------------
// Generate mock users
// ---------------------
function generateUsers(): User[] {
  return [
    {
      id: 1,
      email: "alex@contextshop.com",
      username: "alexrivera",
      name: { firstname: "Alex", lastname: "Rivera" },
    },
    {
      id: 2,
      email: "sam@contextshop.com",
      username: "samchen",
      name: { firstname: "Sam", lastname: "Chen" },
    },
    {
      id: 3,
      email: "jordan@contextshop.com",
      username: "jordantaylor",
      name: { firstname: "Jordan", lastname: "Taylor" },
    },
    ...Array.from({ length: 97 }, () => ({
      id: faker.number.int({ min: 4, max: 10e7 }),
      email: faker.internet.email(),
      username: faker.internet.username(),
      name: {
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
      },
    })),
  ];
}

// ---------------------
// Generate reviews
// ---------------------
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

function generateReviews(products: Product[], users: User[]): Review[] {
  const reviews: Review[] = [];

  for (const product of products) {
    const reviewCount = faker.number.int({ min: 0, max: 400 });
    for (let i = 0; i < reviewCount; i++) {
      const user = users[faker.number.int({ min: 3, max: users.length - 1 })];
      reviews.push({
        id: faker.string.uuid(),
        productId: product.id,
        userId: user.id,
        username: user.username,
        rating: faker.number.int({ min: 1, max: 5 }),
        title: faker.lorem.sentence({ min: 3, max: 8 }),
        body: faker.lorem.paragraph({ min: 1, max: 3 }),
        createdAt: faker.date.recent({ days: 90 }).getTime(),
        helpful: faker.number.int({ min: 0, max: 42 }),
      });
    }
  }

  return reviews;
}

// ---------------------
// Export singletons (generated once, reused everywhere)
// ---------------------
export const MOCK_PRODUCTS: Product[] = generateProducts(30);
export const MOCK_USERS: User[] = generateUsers();
export const MOCK_REVIEWS: Review[] = generateReviews(
  MOCK_PRODUCTS,
  MOCK_USERS,
);

MOCK_PRODUCTS.forEach((product) => {
  const productReviews = MOCK_REVIEWS.filter(
    (review) => review.productId === product.id,
  );
  const totalRating = productReviews.reduce(
    (sum, review) => sum + review.rating,
    0,
  );
  const avgRating =
    productReviews.length > 0 ? totalRating / productReviews.length : 0;
  product.rating.rate = avgRating;
});

// Featured products placeholder
const makeFeaturedPlaceholder = () => {
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({
    id: 773 + i,
    title: "Placeholder",
    image: "/placeholder.svg",
    description: "Lorem ipsum dolor sit amet consectetur adipisicing elit",
    category: "electronics",
    price: 322,
    rating: {
      count: 1337,
      rate: 6.7,
    },
  }));
};

export const MOCK_FEATURED_PRODUCTS = makeFeaturedPlaceholder();
