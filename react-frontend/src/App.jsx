import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Loader2 } from 'lucide-react';
import ProductCard from './components/ProductCard';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import CategoryBar from './components/CategoryBar';
import FilterSidebar from './components/FilterSidebar';
import PriceComparison from './components/PriceComparison';
import SearchSuggestions from './components/SearchSuggestions';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi there! I'm your <strong>AI Price Comparison Assistant</strong>. Search for any product and I'll compare Amazon &amp; Flipkart prices instantly!",
      isWelcome: true
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [showHero, setShowHero] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filters, setFilters] = useState({ maxPrice: 200000, minRating: 0, sources: { Amazon: true, Flipkart: true } });
  const [hasResults, setHasResults] = useState(false);
  const [wishlistCount] = useState(0);
  const endOfMessagesRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const submitQuery = async (q) => {
    const trimmed = (q || query).trim();
    if (!trimmed || isLoading) return;

    setShowHero(false);
    setShowSuggestions(false);
    setMessages(prev => [...prev, { role: 'user', content: trimmed }]);
    setQuery('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/chat', { query: trimmed });
      const data = response.data;

      setHasResults(true);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Found <strong>${data.total_results}</strong> results for &ldquo;<em>${data.query}</em>&rdquo;`,
        data,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Couldn't connect to the server. Make sure the Flask backend is running on <strong>port 5000</strong>.",
        isError: true,
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuery(query);
  };

  const applyFilters = (products) => {
    if (!products) return [];
    return products.filter(p => {
      if (p.price_numeric > filters.maxPrice) return false;
      if (filters.minRating > 0) {
        const r = parseFloat(p.rating);
        if (isNaN(r) || r < filters.minRating) return false;
      }
      if (!filters.sources[p.source]) return false;
      return true;
    });
  };

  return (
    <div className="app-root">
      <Navbar
        wishlistCount={wishlistCount}
        onSearch={submitQuery}
      />

      <div className="app-body">
        {/* Filter sidebar (only visible when there are results) */}
        {hasResults && (
          <FilterSidebar
            onFilter={setFilters}
            initialFilters={filters}
          />
        )}

        {/* Main content */}
        <div className="main-content">
          {/* Hero (first load) */}
          {showHero && (
            <>
              <HeroBanner onSearch={submitQuery} />
              <CategoryBar onSelect={submitQuery} />
            </>
          )}

          {/* Category bar (always shown after first search) */}
          {!showHero && (
            <CategoryBar onSelect={submitQuery} />
          )}

          {/* Chat messages */}
          <div className="chat-container">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message-wrapper ${msg.role === 'user' ? 'user' : 'bot'}`}>
                <div className={`message ${msg.role === 'user' ? 'user' : 'bot'} ${msg.isError ? 'error' : ''}`}>

                  {/* Message text */}
                  <div className="markdown" dangerouslySetInnerHTML={{ __html: msg.content }} />

                  {/* Price comparison */}
                  {msg.data?.price_comparison && (
                    <PriceComparison
                      priceComparison={msg.data.price_comparison}
                      totalResults={msg.data.total_results}
                    />
                  )}

                  {/* Cheapest pick */}
                  {msg.data?.cheapest && (
                    <div style={{ marginTop: '1.5rem' }}>
                      <div className="section-label">Top Pick — Cheapest</div>
                      <div className="products-grid single">
                        <ProductCard product={msg.data.cheapest} isCheapest={true} />
                      </div>
                    </div>
                  )}

                  {/* Other results (filtered) */}
                  {msg.data?.all_results?.length > 1 && (() => {
                    const others = applyFilters(
                      msg.data.all_results.filter(r => r.name !== msg.data.cheapest?.name)
                    );
                    return others.length > 0 ? (
                      <div style={{ marginTop: '2rem' }}>
                        <div className="section-label">Other Options ({others.length})</div>
                        <div className="products-grid">
                          {others.map((product, pIdx) => (
                            <ProductCard key={pIdx} product={product} />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontSize: '0.9rem' }}>
                        No other products match your filters.
                      </p>
                    );
                  })()}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="message-wrapper bot">
                <div className="message bot" style={{ padding: '0.75rem 1.25rem' }}>
                  <div className="typing-indicator">
                    <div className="dot" /><div className="dot" /><div className="dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          {/* Input area */}
          <div className="input-area-wrapper">
            <form className="input-area" onSubmit={handleSubmit}>
              <div className="input-container">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => { setQuery(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  placeholder="E.g. best gaming laptop under 70000…"
                  disabled={isLoading}
                />
                <button type="submit" className="send-button" disabled={!query.trim() || isLoading}>
                  {isLoading ? <Loader2 className="spinner" size={18} /> : <Send size={18} />}
                </button>
              </div>
              {showSuggestions && (
                <SearchSuggestions query={query} onSelect={(s) => { setQuery(s); setShowSuggestions(false); inputRef.current?.focus(); }} />
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
