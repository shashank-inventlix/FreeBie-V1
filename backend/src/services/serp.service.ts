export interface ProductRecommendation {
  title: string;
  source: string;
  price?: string;
  link: string;
  thumbnail?: string;
}

export class SerpService {
  /**
   * Search for products online using SerpApi (Google Shopping)
   * Falls back to realistic mock data if SERPAPI_KEY is not provided.
   */
  static async searchProducts(query: string): Promise<ProductRecommendation[]> {
    const apiKey = process.env.SERPAPI_KEY;

    if (!apiKey) {
      console.log(`[SerpService] No SERPAPI_KEY found. Using mock data for query: "${query}"`);
      return this.getMockData(query);
    }

    try {
      console.log(`[SerpService] Fetching Google Shopping results for: "${query}"`);
      const url = new URL('https://serpapi.com/search');
      url.searchParams.append('engine', 'google_shopping');
      url.searchParams.append('q', query);
      url.searchParams.append('api_key', apiKey);
      url.searchParams.append('num', '5');

      const response = await fetch(url.toString());
      const data = await response.json();

      if (data && data.shopping_results && data.shopping_results.length > 0) {
        require('fs').appendFileSync('serp_debug.log', `[SUCCESS] Fetched ${data.shopping_results.length} items for query: ${query}\n`);
        return data.shopping_results.slice(0, 5).map((item: any) => ({
          title: item.title,
          source: item.source,
          price: item.price,
          link: item.product_link || item.link,
          thumbnail: item.thumbnail
        }));
      }

      console.log(`[SerpService] No shopping results from SerpApi for query: "${query}". Falling back to mock data.`);
      require('fs').appendFileSync('serp_debug.log', `[NO_RESULTS] Query: ${query}, Response: ${JSON.stringify(data).substring(0, 200)}\n`);
      return this.getMockData(query);
    } catch (error: any) {
      console.error('[SerpService] Failed to fetch from SerpApi:', error);
      require('fs').appendFileSync('serp_debug.log', `[ERROR] Query: ${query}, Error: ${error.message}\n`);
      return this.getMockData(query);
    }
  }

  private static getMockData(query: string): ProductRecommendation[] {
    // Generate some contextual mock data based on the query, or fallback to generic
    const q = query.toLowerCase();
    let items: ProductRecommendation[] = [];

    if (q.includes('shirt') || q.includes('t-shirt')) {
      items = [
        { title: "Classic Cotton Crewneck T-Shirt", source: "Zara", price: "$25.00", link: "https://zara.com", thumbnail: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80" },
        { title: "Essential V-Neck Tee", source: "H&M", price: "$14.99", link: "https://hm.com", thumbnail: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400&q=80" },
        { title: "Graphic Print Oversized Shirt", source: "ASOS", price: "$32.00", link: "https://asos.com", thumbnail: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&q=80" }
      ];
    } else if (q.includes('shoe') || q.includes('sneaker')) {
      items = [
        { title: "Air Max 270 React", source: "Nike", price: "$150.00", link: "https://nike.com", thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80" },
        { title: "Ultraboost 22", source: "Adidas", price: "$180.00", link: "https://adidas.com", thumbnail: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&q=80" },
        { title: "Classic Canvas Sneakers", source: "Converse", price: "$65.00", link: "https://converse.com", thumbnail: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&q=80" }
      ];
    } else {
      items = [
        { title: `Premium ${query} - Option 1`, source: "Nordstrom", price: "$89.99", link: "https://nordstrom.com", thumbnail: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80" },
        { title: `Designer ${query} - Option 2`, source: "SSENSE", price: "$120.00", link: "https://ssense.com", thumbnail: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&q=80" },
        { title: `Casual ${query} - Option 3`, source: "Macy's", price: "$45.50", link: "https://macys.com", thumbnail: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80" }
      ];
    }

    return items;
  }
}
