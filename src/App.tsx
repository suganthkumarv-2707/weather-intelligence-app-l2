import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import CurrentWeatherCard from './components/CurrentWeather';
import ForecastSection from './components/ForecastSection';
import RecommendationPanel from './components/RecommendationPanel';
import { generateWeatherIntelligence } from './utils/weather';
import { GeocodingResult, ForecastResponse, WeatherIntelligence } from './types';
import { 
  CloudSun, 
  Settings, 
  MapPin, 
  RefreshCw, 
  AlertTriangle, 
  Moon, 
  Sun,
  Layers,
  Thermometer,
  Info
} from 'lucide-react';

const DEFAULT_CITY: GeocodingResult = {
  id: 1264527,
  name: 'Chennai',
  latitude: 13.0827,
  longitude: 80.2707,
  country: 'India',
  country_code: 'IN',
  admin1: 'Tamil Nadu',
  elevation: 9
};

export default function App() {
  // State 1: Active city for weather lookup
  const [selectedCity, setSelectedCity] = useState<GeocodingResult>(() => {
    const saved = localStorage.getItem('wi_selected_city');
    return saved ? JSON.parse(saved) : DEFAULT_CITY;
  });

  // State 2: Metric systems (Celsius vs Fahrenheit)
  const [isFahrenheit, setIsFahrenheit] = useState<boolean>(() => {
    return localStorage.getItem('wi_is_fahrenheit') === 'true';
  });

  // State 3: Favorite locations
  const [favorites, setFavorites] = useState<GeocodingResult[]>(() => {
    const saved = localStorage.getItem('wi_favorites');
    return saved ? JSON.parse(saved) : [DEFAULT_CITY];
  });

  // State 4: Recent queries
  const [recentSearches, setRecentSearches] = useState<GeocodingResult[]>(() => {
    const saved = localStorage.getItem('wi_recent_searches');
    return saved ? JSON.parse(saved) : [];
  });

  // State 5: Forecast & weather payloads
  const [weatherData, setWeatherData] = useState<ForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync state changes to localStorage
  useEffect(() => {
    localStorage.setItem('wi_selected_city', JSON.stringify(selectedCity));
  }, [selectedCity]);

  useEffect(() => {
    localStorage.setItem('wi_is_fahrenheit', String(isFahrenheit));
  }, [isFahrenheit]);

  useEffect(() => {
    localStorage.setItem('wi_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('wi_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Load weather when selectedCity updates
  const fetchWeather = async (city: GeocodingResult) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      // Use the open-meteo forecast endpoint with extra metrics like precipitation and wind speeds
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,windspeed_10m_max&timezone=auto`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failure contacting meteorological database');
      }
      
      const data: ForecastResponse = await response.json();
      if (!data.current_weather || !data.daily) {
        throw new Error('Incomplete weather parameters received');
      }
      
      setWeatherData(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to load forecast indices for this destination.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(selectedCity);
  }, [selectedCity]);

  // Favorite toggle helper
  const handleToggleFavorite = (city: GeocodingResult) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === city.id);
      if (exists) {
        return prev.filter((item) => item.id !== city.id);
      } else {
        return [...prev, city];
      }
    });
  };

  // Recent Searches helper
  const handleCitySelect = (city: GeocodingResult) => {
    setSelectedCity(city);
    setRecentSearches((prev) => {
      // Keep only unique entries up to 8 items
      const filtered = prev.filter((item) => item.id !== city.id);
      return [city, ...filtered].slice(0, 8);
    });
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
  };

  // Compute Weather Intelligence variables if we have data
  const intelligence: WeatherIntelligence | null = 
    weatherData && weatherData.current_weather && weatherData.daily
      ? generateWeatherIntelligence(weatherData.current_weather, weatherData.daily)
      : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* Visual Accent Top Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-teal-500 to-amber-500" />

      {/* Primary Header */}
      <header className="border-b border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-teal-500 text-white rounded-xl shadow-md">
              <CloudSun size={20} id="brand-logo-icon" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight bg-gradient-to-r from-blue-600 to-teal-500 dark:from-blue-400 dark:to-teal-300 bg-clip-text text-transparent">
                Weather Intelligence
              </span>
              <span className="text-[10px] block text-slate-400 font-bold tracking-widest uppercase">
                Atmosphere Core
              </span>
            </div>
          </div>

          {/* Quick Configs / Switchers */}
          <div className="flex items-center gap-3">
            {/* Unit Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-850">
              <button
                id="toggle-celsius-btn"
                onClick={() => setIsFahrenheit(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  !isFahrenheit
                    ? 'bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 shadow-xs'
                    : 'text-slate-450 hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                °C
              </button>
              <button
                id="toggle-fahrenheit-btn"
                onClick={() => setIsFahrenheit(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  isFahrenheit
                    ? 'bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 shadow-xs'
                    : 'text-slate-450 hover:text-slate-700 dark:hover:text-slate-350'
                }`}
              >
                °F
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Search Segment */}
        <section className="mb-8 max-w-3xl mx-auto" id="search-section-wrapper">
          <SearchBar
            onCitySelect={handleCitySelect}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            recentSearches={recentSearches}
            onClearRecent={handleClearRecent}
          />
        </section>

        {/* Error Boundary Display */}
        {errorMessage && (
          <section className="max-w-xl mx-auto my-12" id="error-fallback-wrapper">
            <div className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-950/50 rounded-3xl p-6 sm:p-8 shadow-xl text-center">
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-2xl w-16 h-16 flex items-center justify-center mx-auto mb-5 border border-rose-100/50">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
                Destination Not Found
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
                {errorMessage} Please verify the spelling or check your connection parameters and try again.
              </p>
              
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  id="error-retry-fetch-btn"
                  onClick={() => fetchWeather(selectedCity)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <RefreshCw size={14} />
                  Retry Fetch
                </button>
                <button
                  id="error-reset-default-btn"
                  onClick={() => handleCitySelect(DEFAULT_CITY)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
                >
                  Reset to {DEFAULT_CITY.name}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Loading Skeleton Panel */}
        {isLoading && !errorMessage && (
          <section className="space-y-8 animate-pulse" id="loading-state-skeleton">
            {/* Current Weather Card Skeleton */}
            <div className="bg-slate-100 dark:bg-slate-900 h-64 rounded-3xl" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Forecast Skeleton (Col Span 7) */}
              <div className="lg:col-span-7 bg-slate-100 dark:bg-slate-900 h-96 rounded-3xl" />
              
              {/* Recommendations Skeleton (Col Span 5) */}
              <div className="lg:col-span-5 bg-slate-100 dark:bg-slate-900 h-96 rounded-3xl" />
            </div>
          </section>
        )}

        {/* Main Weather Intelligence Panel (Success State) */}
        {!isLoading && !errorMessage && weatherData && (
          <div className="space-y-8" id="weather-dashboard-viewport">
            
            {/* 1. Prominent Status Card */}
            <section id="current-weather-wrapper">
              <CurrentWeatherCard
                current={weatherData.current_weather!}
                daily={weatherData.daily!}
                selectedCity={selectedCity}
                isFahrenheit={isFahrenheit}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
              />
            </section>

            {/* 2. Side-By-Side Grid: Forecast on left, Planning on right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Forecast (7 cards or clean SVG graph) */}
              <section className="lg:col-span-7" id="weekly-forecast-wrapper">
                <ForecastSection
                  daily={weatherData.daily!}
                  isFahrenheit={isFahrenheit}
                />
              </section>

              {/* Data-driven automated planning advisor */}
              {intelligence && (
                <section className="lg:col-span-5" id="planning-recommendations-wrapper">
                  <RecommendationPanel intelligence={intelligence} />
                </section>
              )}

            </div>
          </div>
        )}

      </main>

      {/* Footer copyright */}
      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:items-center sm:justify-between gap-4">
          
          <div className="flex items-center justify-center sm:justify-start gap-2.5">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold">
              © 2026 Weather Intelligence.
            </span>
            <span className="text-slate-300 dark:text-slate-800">•</span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold">
              Real-time modeling by Open-Meteo.
            </span>
          </div>

          <div className="mt-4 sm:mt-0 flex items-center justify-center gap-1.5 text-xs text-slate-400 bg-slate-50 dark:bg-slate-900/50 px-3.5 py-1.5 rounded-full border border-slate-100 dark:border-slate-850/80 max-w-max mx-auto sm:mx-0">
            <Info size={13} className="text-blue-400" />
            <span>Responsive Layout • High Performance Static Bundle</span>
          </div>

        </div>
      </footer>

    </div>
  );
}
