import React, { useState } from 'react';

const CATEGORIES = [
    { label: 'All', icon: '', query: '' },
    { label: 'Phones', icon: '', query: 'best smartphone' },
    { label: 'Laptops', icon: '', query: 'laptop' },
    { label: 'Earphones', icon: '', query: 'wireless earphones' },
    { label: 'TVs', icon: '', query: 'smart tv' },
    { label: 'Shoes', icon: '', query: 'running shoes' },
    { label: 'Watches', icon: '', query: 'smartwatch' },
    { label: 'Tablets', icon: '', query: 'android tablet' },
    { label: 'Cameras', icon: '', query: 'digital camera' },
    { label: 'Shirts', icon: '', query: 'men shirt' },
    { label: 'Samsung', icon: '', query: 'samsung phone' },
    { label: 'Apple', icon: '', query: 'iphone' },
];

const CategoryBar = ({ onSelect, activeCategory }) => {
    const [active, setActive] = useState(activeCategory || 'All');

    const handleClick = (cat) => {
        setActive(cat.label);
        if (onSelect && cat.query) onSelect(cat.query);
    };

    return (
        <div className="category-bar-wrapper">
            <div className="category-bar">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat.label}
                        className={`category-chip ${active === cat.label ? 'active' : ''}`}
                        onClick={() => handleClick(cat)}
                    >
                        <span className="category-icon">{cat.icon}</span>
                        <span>{cat.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default CategoryBar;
