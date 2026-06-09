export interface IProductComment {
  commentId: string;
  username: string;
  rating: number;
  comment: string;
  likes: number;
  createdAt: string;
}

export interface IProductAPI {
  productId: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  styleType: string;
  fashionStyle: string;
  aesthetic: string;
  tags: string[];
  color: string;
  price: number;
  discountPercentage: number;
  finalPrice: number;
  thumbnail: string;
  images: string[];
  rating: number;
  totalReviews: number;
  comments: IProductComment[];
  stock: number;
  views: number;
  wishlistCount: number;
  trendingScore: number;
  engagementScore: number;
  collection: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPaginatedProductResponse {
  products: IProductAPI[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalProducts: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface IProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  images: string[];
  thumbnail: string;
  category: ICategory;
  brand: string;
  sku: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  tags: string[];
  attributes: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface ICategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  isActive: boolean;
  productCount: number;
}

export interface IReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  productId: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ICartItem {
  id?: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  thumbnail: string;
  maxQuantity: number;
  size?: string;
}

export interface IWishlistItem {
  productId: string;
  name: string;
  price: number;
  thumbnail: string;
  addedAt: string;
}

export interface IProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  rating?: number;
  sortBy?: "price" | "rating" | "newest" | "popular";
  sortOrder?: "asc" | "desc";
  search?: string;
}
