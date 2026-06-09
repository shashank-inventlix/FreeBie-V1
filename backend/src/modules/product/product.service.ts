import Product, { IProduct } from '../../models/Product';
import { ApiError } from '../../utils/ApiError';

interface ProductFilters {
  category?: string;
  collection?: string;
  color?: string;
  status?: string;
  tag?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  order?: string;
  page: number;
  limit: number;
}

interface PaginatedResult {
  products: IProduct[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalProducts: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

class ProductService {
  /**
   * Fetch all products with optional filtering, sorting, and pagination
   */
  async getAllProducts(filters: ProductFilters): Promise<PaginatedResult> {
    const query: Record<string, any> = { status: 'active' };

    if (filters.category) query.category = { $regex: new RegExp(`^${filters.category}$`, 'i') };
    if (filters.collection) query.collection = filters.collection;
    if (filters.color) query.color = { $regex: new RegExp(filters.color, 'i') };
    if (filters.status) query.status = filters.status;
    if (filters.tag) query.tags = { $in: [filters.tag] };
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.finalPrice = {};
      if (filters.minPrice !== undefined) query.finalPrice.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.finalPrice.$lte = filters.maxPrice;
    }

    // Sorting
    const sortField = filters.sortBy || 'trendingScore';
    const sortOrder = filters.order === 'asc' ? 1 : -1;
    const sortOptions: Record<string, 1 | -1> = { [sortField]: sortOrder };

    // Pagination
    const page = Math.max(1, filters.page);
    const limit = Math.min(50, Math.max(1, filters.limit));
    const skip = (page - 1) * limit;

    const PRODUCT_LIST_FIELDS = 'productId title slug price finalPrice discountPercentage thumbnail category color stock tags rating totalReviews status collection brand fashionStyle';

    const [products, totalProducts] = await Promise.all([
      Product.find(query).select(PRODUCT_LIST_FIELDS).sort(sortOptions).skip(skip).limit(limit).lean(),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalProducts / limit);

    return {
      products: products as IProduct[],
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  /**
   * Fetch a single product by slug and increment its view count
   */
  async getProductBySlug(slug: string): Promise<IProduct> {
    const product = await Product.findOneAndUpdate(
      { 
        $or: [{ slug }, { productId: slug }],
        status: 'active' 
      },
      { $inc: { views: 1 } },
      { new: true }
    ).lean();

    if (!product) {
      throw new ApiError(404, 'Product not found.');
    }

    return product as IProduct;
  }

  /**
   * Fetch top trending products sorted by trendingScore
   */
  async getTrendingProducts(limit: number): Promise<IProduct[]> {
    const PRODUCT_LIST_FIELDS = 'productId title slug price finalPrice discountPercentage thumbnail category color stock tags rating totalReviews status collection brand fashionStyle';
    const products = await Product.find({ status: 'active' })
      .select(PRODUCT_LIST_FIELDS)
      .sort({ trendingScore: -1 })
      .limit(Math.min(limit, 50))
      .lean();

    return products as IProduct[];
  }

  /**
   * Search products by title, description, or tags
   */
  async searchProducts(query: string, page: number, limit: number): Promise<PaginatedResult> {
    if (!query || query.trim().length === 0) {
      throw new ApiError(400, 'Search query is required.');
    }

    const searchRegex = new RegExp(query.trim(), 'i');

    const searchFilter = {
      status: 'active' as const,
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { tags: { $in: [searchRegex] } },
        { color: searchRegex },
        { category: searchRegex },
      ],
    };

    const safeLimit = Math.min(50, Math.max(1, limit));
    const safePage = Math.max(1, page);
    const skip = (safePage - 1) * safeLimit;

    const PRODUCT_LIST_FIELDS = 'productId title slug price finalPrice discountPercentage thumbnail category color stock tags rating totalReviews status collection brand fashionStyle';

    const [products, totalProducts] = await Promise.all([
      Product.find(searchFilter).select(PRODUCT_LIST_FIELDS).sort({ trendingScore: -1 }).skip(skip).limit(safeLimit).lean(),
      Product.countDocuments(searchFilter),
    ]);

    const totalPages = Math.ceil(totalProducts / safeLimit);

    return {
      products: products as unknown as IProduct[],
      pagination: {
        currentPage: safePage,
        totalPages,
        totalProducts,
        hasNextPage: safePage < totalPages,
        hasPrevPage: safePage > 1,
      },
    };
  }

  /**
   * Get all distinct categories
   */
  async getCategories(): Promise<string[]> {
    const categories = await Product.distinct('category', { status: 'active' });
    return categories;
  }

  /**
   * Add a review to a product
   */
  async addReview(slug: string, userId: string, rating: number, commentText: string): Promise<IProduct> {
    const { Types } = require('mongoose');
    const User = require('../../models/User').default;
    
    if (rating < 1 || rating > 5) {
      throw new ApiError(400, 'Rating must be between 1 and 5');
    }
    
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const product = await Product.findOne({ slug });
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    // Create the new comment object
    const newComment = {
      commentId: new Types.ObjectId().toHexString(),
      username: user.name || 'Anonymous',
      rating,
      comment: commentText,
      likes: 0,
      createdAt: new Date()
    };

    // Calculate new total rating and reviews
    const currentTotalReviews = product.totalReviews || 0;
    const currentRating = product.rating || 0;
    
    const newTotalReviews = currentTotalReviews + 1;
    // (current average * current total) + new rating / new total
    const newRating = ((currentRating * currentTotalReviews) + rating) / newTotalReviews;

    const updatedProduct = await Product.findOneAndUpdate(
      { slug },
      { 
        $push: { comments: newComment },
        $set: { 
          rating: Number(newRating.toFixed(1)), 
          totalReviews: newTotalReviews 
        }
      },
      { new: true }
    ).lean();

    return updatedProduct as IProduct;
  }
}

export const productService = new ProductService();
export default productService;
