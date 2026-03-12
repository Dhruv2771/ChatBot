import React from 'react';
import { Search } from 'lucide-react';

const SUGGESTIONS = [
    'best phone under 15000',
    'gaming laptop',
    'wireless earphones',
    'samsung 5g phone',
    'best 4k tv',
    'nike running shoes',
    'smartwatch under 3000',
    'oneplus mobile',
    'iphone 14',
    'redmi note 13',
];

const SearchSuggestions = ({ query, onSelect }) => {
    if (!query || query.length < 2) return null;

    const filtered = SUGGESTIONS.filter(s =>
        s.toLowerCase().includes(query.toLowerCase())
    );

    const items = filtered.length > 0 ? filtered : [`Search for "${query}"`];

    return (
        <div className="search-suggestions">
            {items.map((s, idx) => (
                <button
                    key={idx}
                    className="suggestion-item"
                    onMouseDown={() => onSelect(s.startsWith('Search for') ? query : s)}
                >
                    <Search size={13} className="suggestion-icon" />
                    <span>{s}</span>
                </button>
            ))}
        </div>
    );
};

export default SearchSuggestions;
