import React from 'react';
import { Crown, TrendingDown, Minus } from 'lucide-react';

const PriceComparison = ({ priceComparison, totalResults }) => {
    if (!priceComparison || Object.keys(priceComparison).length === 0) return null;

    const { amazon_cheapest, flipkart_cheapest, cheaper_on, you_save } = priceComparison;
    const hasBoth = amazon_cheapest && flipkart_cheapest;

    return (
        <div className="price-comparison-card glass">
            <div className="pc-header">
                <TrendingDown size={18} className="pc-icon" />
                <span>Platform Price Comparison</span>
                {totalResults && (
                    <span className="pc-count">{totalResults} products found</span>
                )}
            </div>

            <div className="pc-platforms">

                <div className={`pc-platform ${cheaper_on === 'Amazon' ? 'pc-winner' : ''}`}>
                    <div className="pc-platform-header">
                        <span className="pc-platform-name amazon-text">Amazon</span>
                        {cheaper_on === 'Amazon' && (
                            <span className="pc-crown"><Crown size={14} fill="#f59e0b" color="#f59e0b" /> Best</span>
                        )}
                    </div>
                    <div className="pc-platform-price">
                        {amazon_cheapest || <span className="pc-na">Not available</span>}
                    </div>
                </div>


                {hasBoth && (
                    <div className="pc-vs">
                        <div className="pc-vs-line" />
                        <span>VS</span>
                        <div className="pc-vs-line" />
                    </div>
                )}


                <div className={`pc-platform ${cheaper_on === 'Flipkart' ? 'pc-winner' : ''}`}>
                    <div className="pc-platform-header">
                        <span className="pc-platform-name flipkart-text">Flipkart</span>
                        {cheaper_on === 'Flipkart' && (
                            <span className="pc-crown"><Crown size={14} fill="#f59e0b" color="#f59e0b" /> Best</span>
                        )}
                    </div>
                    <div className="pc-platform-price">
                        {flipkart_cheapest || <span className="pc-na">Not available</span>}
                    </div>
                </div>
            </div>


            {you_save && cheaper_on && cheaper_on !== 'Same price on both' && (
                <div className="pc-savings">
                    Buy on <strong>{cheaper_on}</strong> and save <strong>{you_save}</strong>!
                </div>
            )}
            {cheaper_on === 'Same price on both' && (
                <div className="pc-savings pc-same">
                    <Minus size={14} /> Same price on both platforms
                </div>
            )}
        </div>
    );
};

export default PriceComparison;
