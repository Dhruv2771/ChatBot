import React, { useState } from 'react';
import { ShoppingCart, Bot, Search, Heart, Menu, X } from 'lucide-react';

const Navbar = ({ cartCount = 0, wishlistCount = 0, onSearch }) => {
    const [searchVal, setSearchVal] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchVal.trim() && onSearch) onSearch(searchVal.trim());
        setSearchVal('');
    };

    return (
        <nav className="navbar glass">

            <div className="navbar-logo">
                <Bot size={26} color="#60a5fa" />
                <span className="navbar-brand">SmartBuy<span className="brand-ai">AI</span></span>
            </div>


            <form className="navbar-search" onSubmit={handleSearch}>
                <Search size={16} className="navbar-search-icon" />
                <input
                    type="text"
                    value={searchVal}
                    onChange={e => setSearchVal(e.target.value)}
                    placeholder="Search products across Amazon & Flipkart…"
                />
                {searchVal && (
                    <button type="submit" className="navbar-search-btn">Go</button>
                )}
            </form>


            <div className="navbar-actions">
                <a href="https://www.amazon.in" target="_blank" rel="noopener noreferrer" className="nav-platform-link amazon">
                    Amazon
                </a>
                <a href="https://www.flipkart.com" target="_blank" rel="noopener noreferrer" className="nav-platform-link flipkart">
                    Flipkart
                </a>

                <button className="nav-icon-btn" title="Wishlist">
                    <Heart size={20} />
                    {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
                </button>

                <button className="nav-icon-btn" title="Cart">
                    <ShoppingCart size={20} />
                    {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
                </button>


                <button className="nav-hamburger" onClick={() => setMenuOpen(o => !o)}>
                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>


            {menuOpen && (
                <div className="navbar-mobile-menu">
                    <a href="https://www.amazon.in" target="_blank" rel="noopener noreferrer">Amazon</a>
                    <a href="https://www.flipkart.com" target="_blank" rel="noopener noreferrer">Flipkart</a>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
