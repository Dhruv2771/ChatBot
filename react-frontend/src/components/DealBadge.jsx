import React from 'react';

const VARIANTS = {
    best: { label: 'Best Deal', cls: 'badge-best' },
    rated: { label: 'Top Rated', cls: 'badge-rated' },
    trending: { label: 'Trending', cls: 'badge-trending' },
    cheap: { label: 'Cheapest', cls: 'badge-cheap' },
    discount: { label: 'Big Saving', cls: 'badge-discount' },
};

const DealBadge = ({ variant = 'best' }) => {
    const v = VARIANTS[variant] || VARIANTS.best;
    return (
        <span className={`deal-badge ${v.cls}`}>{v.label}</span>
    );
};

export const resolveBadge = (product, isCheapest = false) => {
    if (isCheapest) return 'cheap';
    if (product.discount_pct >= 25 || (typeof product.discount === 'string' && parseInt(product.discount) >= 25)) return 'discount';
    const rating = parseFloat(product.rating);
    if (!isNaN(rating) && rating >= 4.4) return 'rated';
    if (product.similarity >= 0.75) return 'best';
    return null;
};

export default DealBadge;
