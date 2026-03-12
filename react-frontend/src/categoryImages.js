// Category-specific curated Unsplash image URLs (free, no-auth needed)
// Using Unsplash Source API: https://source.unsplash.com/featured/?{keyword}
// These are deterministic, high-quality fallbacks per product category.

const CATEGORY_IMAGES = {
    // Phones / Mobile
    smartphone: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format',
    phone: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format',
    mobile: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format',
    iphone: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400&h=300&fit=crop&auto=format',
    samsung: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=300&fit=crop&auto=format',

    // Laptops / Computers
    laptop: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop&auto=format',
    notebook: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop&auto=format',
    computer: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&h=300&fit=crop&auto=format',
    gaming: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=300&fit=crop&auto=format',

    // Audio
    earphone: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop&auto=format',
    headphone: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop&auto=format',
    earbuds: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop&auto=format',

    // TV
    tv: 'https://images.unsplash.com/photo-1593784991095-a205069533cd?w=400&h=300&fit=crop&auto=format',
    television: 'https://images.unsplash.com/photo-1593784991095-a205069533cd?w=400&h=300&fit=crop&auto=format',

    // Footwear
    shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&auto=format',
    sneakers: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&auto=format',
    footwear: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&auto=format',
    nike: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&auto=format',
    adidas: 'https://images.unsplash.com/photo-1608231387042-66d1773d3028?w=400&h=300&fit=crop&auto=format',
    sandal: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=400&h=300&fit=crop&auto=format',

    // Watches
    watch: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop&auto=format',
    smartwatch: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=300&fit=crop&auto=format',

    // Clothing
    shirt: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop&auto=format',
    tshirt: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop&auto=format',
    jeans: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=300&fit=crop&auto=format',
    dress: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=300&fit=crop&auto=format',
    kurta: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=300&fit=crop&auto=format',

    // Camera
    camera: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop&auto=format',
    dslr: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop&auto=format',

    // Tablet
    tablet: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format',
    ipad: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format',

    // Bags
    bag: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop&auto=format',
    backpack: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop&auto=format',

    // Default
    default: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=300&fit=crop&auto=format',
};

/**
 * Resolve the best image URL for a product.
 * Checks product name and category against known keywords.
 * @param {string} name - product name
 * @param {string} category - product category
 * @returns {string} image URL
 */
export const getProductImage = (name = '', category = '') => {
    const text = `${name} ${category}`.toLowerCase();
    for (const [keyword, url] of Object.entries(CATEGORY_IMAGES)) {
        if (keyword === 'default') continue;
        if (text.includes(keyword)) return url;
    }
    return CATEGORY_IMAGES.default;
};
