import React from 'react';
import { Zap } from 'lucide-react';

const QUICK_SEARCHES = [
    'Phones', 'Laptops', 'Earphones', 'TVs',
    'Shoes', 'Watches', 'Shirts', 'Cameras',
];

const HeroBanner = ({ onSearch }) => {
    return (
        <div className="hero-banner">
            <div className="hero-glow hero-glow-1" />
            <div className="hero-glow hero-glow-2" />

            <div className="hero-content">
                <div className="hero-badge">
                    <Zap size={14} fill="currentColor" /> AI-Powered Price Comparison
                </div>

                <h2 className="hero-title">
                    Find the <span className="hero-highlight">Best Deal</span> Across
                    <br />Amazon &amp; Flipkart Instantly
                </h2>

                <p className="hero-sub">
                    Our AI searches millions of products simultaneously and tells you exactly where to buy cheaper.
                </p>


                <div className="hero-chips">
                    {QUICK_SEARCHES.map(chip => (
                        <button
                            key={chip}
                            className="hero-chip"
                            onClick={() => onSearch && onSearch(chip)}
                        >
                            {chip}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default HeroBanner;
