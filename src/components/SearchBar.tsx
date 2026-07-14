import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, Star, History, X } from 'lucide-react';
import { GeocodingResult, GeocodingResponse } from '../types';

interface SearchBarProps {
  onCitySelect: (city: GeocodingResult) => void;
  favorites: GeocodingResult[];
  onToggleFavorite: (city: GeocodingResult) => void;
  recentSearches: GeocodingResult[];
  onClearRecent: () => void;
}

export default function SearchBar({
  onCitySelect,
  favorites,
  onToggleFavorite,
  recentSearches,
  onClearRecent,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced geocoding search
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setSearchError(null);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      setSearchError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=8`
        );
        if (!response.ok) {
          throw new Error('Network error fetching suggestions');
        }
        const data: GeocodingResponse = await response.json();
        
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results);
        } else {
          setSuggestions([]);
          setSearchError('No matching locations found');
        }
      } catch (err) {
        setSearchError('Error finding cities. Check your connection.');
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 450); // 450ms debounce time

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Handle outside clicks to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (city: GeocodingResult) => {
    onCitySelect(city);
    setQuery('');
    setSuggestions([]);
    setIsFocused(false);
  };

  const handleClearInput = () => {
    setQuery('');
    setSuggestions([]);
    setSearchError(null);
  };

  const isFav = (id: number) => favorites.some((f) => f.id === id);

  return (
    <div className="relative w-full z-30" ref={dropdownRef}>
      {/* Input container */}
      <div className="relative flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all duration-300">
        <div className="pl-4 text-slate-400">
          <Search size={20} id="search-bar-icon" />
        </div>
        <input
          id="search-input-field"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search global cities (e.g., Chennai, London, New York...)"
          className="w-full py-4 px-3 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-base"
        />
        
        <div className="flex items-center gap-2 pr-3">
          {isLoading && (
            <Loader2 className="animate-spin text-blue-500" size={18} id="search-spinner" />
          )}
          {query && (
            <button
              id="clear-search-button"
              onClick={handleClearInput}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Floating Dropdown */}
      {isFocused && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden transition-all duration-300 transform origin-top max-h-96 overflow-y-auto">
          {/* Suggestions List */}
          {suggestions.length > 0 && (
            <div className="p-2 border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 py-1 block">
                Matching Cities
              </span>
              <div className="space-y-0.5 mt-1">
                {suggestions.map((city) => (
                  <div
                    key={city.id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors group"
                    onClick={() => handleSelect(city)}
                    id={`suggestion-item-${city.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin size={18} className="text-blue-500 flex-shrink-0" />
                      <div>
                        <span className="font-medium text-slate-800 dark:text-slate-200 block">
                          {city.name}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {city.admin1 ? `${city.admin1}, ` : ''}
                          {city.country || city.country_code || 'Global'}
                        </span>
                      </div>
                    </div>
                    <button
                      id={`favorite-toggle-btn-${city.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(city);
                      }}
                      className={`p-2 rounded-full transition-all hover:scale-115 ${
                        isFav(city.id)
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/10'
                          : 'text-slate-300 hover:text-amber-500 bg-transparent'
                      }`}
                    >
                      <Star size={16} fill={isFav(city.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search error state inside dropdown */}
          {searchError && (
            <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
              {searchError}
            </div>
          )}

          {/* Favorites list */}
          {query.trim().length < 2 && favorites.length > 0 && (
            <div className="p-2 border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-500 px-3 py-1 block flex items-center gap-1.5">
                <Star size={12} fill="currentColor" /> Favorited Locations
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                {favorites.map((city) => (
                  <div
                    key={`fav-${city.id}`}
                    onClick={() => handleSelect(city)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-amber-50/40 dark:hover:bg-amber-500/5 cursor-pointer transition-colors"
                    id={`favorite-city-shortcut-${city.id}`}
                  >
                    <MapPin size={14} className="text-amber-500 flex-shrink-0" />
                    <div className="truncate">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 block truncate">
                        {city.name}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate block">
                        {city.country_code ? `${city.country_code.toUpperCase()}` : ''}
                        {city.admin1 ? ` • ${city.admin1}` : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Searches */}
          {query.trim().length < 2 && recentSearches.length > 0 && (
            <div className="p-2">
              <div className="flex justify-between items-center px-3 py-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <History size={12} /> Recent Queries
                </span>
                <button
                  id="clear-recent-searches-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearRecent();
                  }}
                  className="text-[10px] text-slate-400 hover:text-rose-500 font-medium transition-colors"
                >
                  Clear All
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                {recentSearches.map((city) => (
                  <div
                    key={`recent-${city.id}`}
                    onClick={() => handleSelect(city)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    id={`recent-city-shortcut-${city.id}`}
                  >
                    <MapPin size={14} className="text-slate-400 flex-shrink-0" />
                    <div className="truncate">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 block truncate">
                        {city.name}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate block">
                        {city.country_code ? `${city.country_code.toUpperCase()}` : ''}
                        {city.admin1 ? ` • ${city.admin1}` : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Default blank placeholder */}
          {query.trim().length < 2 && favorites.length === 0 && recentSearches.length === 0 && (
            <div className="p-8 text-center text-slate-400 dark:text-slate-500">
              <p className="text-sm">Type a city name to explore real-time weather analytics.</p>
              <p className="text-xs mt-1 text-slate-400/80">Support covers Chennai, London, Tokyo, Paris, etc.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
