import React, { useState } from 'react';
import { ExternalLink, Star, Heart, ImageOff } from 'lucide-react';
import DealBadge, { resolveBadge } from './DealBadge';
import { getProductImage } from '../categoryImages';
import '../App.css';

const StarRating = ({ rating }) => {
  const val = parseFloat(rating);
  if (isNaN(val)) return null;
  const full = Math.floor(val);
  const half = val - full >= 0.5;
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          fill={i <= full ? '#f59e0b' : (i === full + 1 && half) ? '#f59e0b' : 'none'}
          color={i <= full || (i === full + 1 && half) ? '#f59e0b' : '#475569'}
        />
      ))}
      <span className="rating-num">{val.toFixed(1)}</span>
    </div>
  );
};

const ACCENT_COLORS = {
  smartphone: '#3b82f6', phone: '#3b82f6', mobile: '#3b82f6', iphone: '#6366f1', samsung: '#1d4ed8',
  laptop: '#8b5cf6', notebook: '#8b5cf6', gaming: '#7c3aed',
  earphone: '#f59e0b', headphone: '#f59e0b', earbuds: '#d97706',
  tv: '#ef4444', television: '#dc2626',
  shoes: '#10b981', sneakers: '#10b981', footwear: '#059669', nike: '#10b981', adidas: '#34d399',
  watch: '#06b6d4', smartwatch: '#0891b2',
  shirt: '#f97316', tshirt: '#ea580c', jeans: '#3b82f6', dress: '#ec4899', kurta: '#8b5cf6',
  camera: '#64748b', tablet: '#6366f1', bag: '#78716c',
};

const getAccentColor = (name = '', category = '') => {
  const text = `${name} ${category}`.toLowerCase();
  for (const [k, v] of Object.entries(ACCENT_COLORS)) {
    if (text.includes(k)) return v;
  }
  return '#6366f1';
};

const ProductCard = ({ product, isCheapest = false }) => {
  const [wishlisted, setWishlisted] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const badge = resolveBadge(product, isCheapest);
  const accentColor = getAccentColor(product.name, product.category);
  const imageUrl = getProductImage(product.name, product.category);

  return (
    <div className="product-card">
      {/* Colored top accent */}
      <div className="product-accent" style={{ background: accentColor }} />


      <div className="product-header">
        <span className="brand-badge">{product.brand || 'Unbranded'}</span>
        <span className={`source-badge ${product.source?.toLowerCase()}`}>{product.source}</span>
      </div>


      {badge && <DealBadge variant={badge} />}


      <div className="product-img-wrapper" style={{ borderColor: accentColor + '55' }}>
        {!imgError ? (
          <>

            {!imgLoaded && <div className="img-skeleton" />}
            <img
              src={imageUrl}
              alt={product.name}
              className={`product-img ${imgLoaded ? 'img-visible' : 'img-hidden'}`}
              onLoad={() => setImgLoaded(true)}
              onError={() => { setImgError(true); setImgLoaded(true); }}
              loading="lazy"
            />
          </>
        ) : (
          <div className="img-fallback" style={{ color: accentColor }}>
            <ImageOff size={28} />
            <span>{product.category || 'Product'}</span>
          </div>
        )}


        <div className={`img-source-tag ${product.source?.toLowerCase()}`}>
          {product.source}
        </div>
      </div>


      <h3 className="product-title" title={product.name}>{product.name}</h3>
      <p className="product-category">{product.category}</p>

      {/* Price */}
      <div className="price-container">
        <span className="current-price">{product.price}</span>
        {product.original_price && product.original_price !== product.price && (
          <span className="original-price">{product.original_price}</span>
        )}
        {product.discount && (
          <span className="discount-badge">{product.discount}</span>
        )}
      </div>

      {/* Stars */}
      <div className="product-meta">
        {product.rating && <StarRating rating={product.rating} />}
        {product.rating_count > 0 && (
          <span className="rating-count">({product.rating_count?.toLocaleString()})</span>
        )}
      </div>

      {/* Actions */}
      <div className="product-actions">
        <a
          href={product.url}
          target="_blank"
          rel="noopener noreferrer"
          className="view-deal-btn"
          style={{ background: accentColor }}
        >
          View Deal <ExternalLink size={13} />
        </a>
        <button
          className={`wishlist-btn ${wishlisted ? 'wishlisted' : ''}`}
          onClick={() => setWishlisted(w => !w)}
          title={wishlisted ? 'Remove from wishlist' : 'Save'}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
