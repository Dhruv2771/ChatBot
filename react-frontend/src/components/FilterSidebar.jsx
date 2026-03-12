import React, { useState } from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';

const FilterSidebar = ({ onFilter, initialFilters }) => {
    const [maxPrice, setMaxPrice] = useState(initialFilters?.maxPrice || 200000);
    const [minRating, setMinRating] = useState(initialFilters?.minRating || 0);
    const [sources, setSources] = useState(initialFilters?.sources || { Amazon: true, Flipkart: true });

    const toggleSource = (src) => {
        setSources(prev => ({ ...prev, [src]: !prev[src] }));
    };

    const handleApply = () => {
        if (onFilter) onFilter({ maxPrice, minRating, sources });
    };

    const handleReset = () => {
        setMaxPrice(200000);
        setMinRating(0);
        setSources({ Amazon: true, Flipkart: true });
        if (onFilter) onFilter({ maxPrice: 200000, minRating: 0, sources: { Amazon: true, Flipkart: true } });
    };

    return (
        <aside className="filter-sidebar glass">
            <div className="filter-header">
                <SlidersHorizontal size={16} />
                <span>Filters</span>
                <button className="filter-reset-btn" onClick={handleReset} title="Reset filters">
                    <RotateCcw size={14} />
                </button>
            </div>

            {/* Price */}
            <div className="filter-section">
                <label className="filter-label">Max Price</label>
                <div className="filter-price-display">₹{maxPrice.toLocaleString()}</div>
                <input
                    type="range"
                    min={500}
                    max={200000}
                    step={500}
                    value={maxPrice}
                    onChange={e => setMaxPrice(Number(e.target.value))}
                    className="price-slider"
                />
                <div className="price-range-labels">
                    <span>₹500</span>
                    <span>₹2,00,000</span>
                </div>
            </div>

            {/* Rating */}
            <div className="filter-section">
                <label className="filter-label">Min Rating</label>
                <div className="rating-options">
                    {[0, 3, 3.5, 4, 4.5].map(r => (
                        <button
                            key={r}
                            className={`rating-option-btn ${minRating === r ? 'active' : ''}`}
                            onClick={() => setMinRating(r)}
                        >
                            {r === 0 ? 'Any' : `${r}★+`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Source */}
            <div className="filter-section">
                <label className="filter-label">Platform</label>
                <div className="source-checkboxes">
                    {['Amazon', 'Flipkart'].map(src => (
                        <label key={src} className="source-label">
                            <input
                                type="checkbox"
                                checked={sources[src]}
                                onChange={() => toggleSource(src)}
                                className="source-checkbox"
                            />
                            <span className={`source-text ${src.toLowerCase()}`}>{src}</span>
                        </label>
                    ))}
                </div>
            </div>

            <button className="filter-apply-btn" onClick={handleApply}>
                Apply Filters
            </button>
        </aside>
    );
};

export default FilterSidebar;
