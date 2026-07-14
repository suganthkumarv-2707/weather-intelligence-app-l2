import React from 'react';
import { CurrentWeather, DailyForecast, GeocodingResult } from '../types';
import { getWeatherCondition } from '../utils/weather';
import WeatherIcon from './WeatherIcon';
import { Wind, Compass, Thermometer, Calendar, Star, Navigation } from 'lucide-react';

interface CurrentWeatherProps {
  current: CurrentWeather;
  daily: DailyForecast;
  selectedCity: GeocodingResult;
  isFahrenheit: boolean;
  favorites: GeocodingResult[];
  onToggleFavorite: (city: GeocodingResult) => void;
}

export default function CurrentWeatherCard({
  current,
  daily,
  selectedCity,
  isFahrenheit,
  favorites,
  onToggleFavorite
}: CurrentWeatherProps) {
  const condition = getWeatherCondition(current.weathercode, current.is_day === 1);
  const isFav = favorites.some((f) => f.id === selectedCity.id);

  // Conversion helpers
  const formatTemp = (celsius: number) => {
    if (isFahrenheit) {
      const f = (celsius * 9) / 5 + 32;
      return `${Math.round(f)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  // Extract high & low of the day
  const todayMax = daily.temperature_2m_max[0] ?? current.temperature;
  const todayMin = daily.temperature_2m_min[0] ?? current.temperature;

  // Calculate generic Wind direction text
  const getWindDirection = (deg: number) => {
    const sectors = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return sectors[Math.round(deg / 45) % 8];
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl transition-all duration-300">
      {/* Top Banner Gradient matching the current weather */}
      <div className={`bg-gradient-to-r ${condition.bgGradient} p-6 sm:p-8 relative overflow-hidden transition-all duration-500`}>
        {/* Subtle abstract background graphic circles */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 dark:bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-32 h-32 bg-black/5 rounded-full blur-2xl -mb-10 pointer-events-none" />

        {/* Header containing metadata and favorites button */}
        <div className="relative flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2">
              <Navigation size={14} className="opacity-75" />
              <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                Current Atmosphere
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 flex items-center gap-2">
              {selectedCity.name}
              {selectedCity.country_code && (
                <span className="text-sm px-2 py-0.5 rounded-lg bg-black/10 font-bold">
                  {selectedCity.country_code.toUpperCase()}
                </span>
              )}
            </h1>
            <p className="text-xs opacity-75 mt-0.5">
              {selectedCity.admin1 ? `${selectedCity.admin1}, ` : ''}
              {selectedCity.country || 'Global Coordinates'}
            </p>
          </div>

          <button
            id="fav-toggle-main-card"
            onClick={() => onToggleFavorite(selectedCity)}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all hover:scale-105 active:scale-95 text-inherit border border-white/10"
            title={isFav ? "Remove from Favorites" : "Add to Favorites"}
          >
            <Star size={18} fill={isFav ? 'currentColor' : 'none'} className={isFav ? 'text-amber-300' : ''} />
          </button>
        </div>

        {/* Main Temperature & Icon Presentation */}
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mt-8">
          <div className="flex items-baseline gap-2">
            <span className="text-6xl sm:text-7xl font-black tracking-tighter">
              {formatTemp(current.temperature)}
            </span>
            <div className="text-sm opacity-90 font-medium">
              <div className="flex items-center gap-1">
                <span className="text-xs opacity-70">High:</span>
                <span>{formatTemp(todayMax)}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs opacity-70">Low:</span>
                <span>{formatTemp(todayMin)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
              <WeatherIcon name={condition.iconName} size={48} className="drop-shadow-md" id="current-weather-icon" />
            </div>
            <div>
              <span className="text-lg font-bold block leading-tight">
                {condition.label}
              </span>
              <span className="text-xs opacity-80 leading-normal block max-w-[240px]">
                {condition.description}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Attributes Panel */}
      <div className="p-6 sm:p-8 bg-slate-50/50 dark:bg-slate-900 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Metric 1: Wind */}
        <div className="bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl flex items-center gap-3 shadow-sm hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Wind size={20} id="wind-metric-icon" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">
              Wind Velocity
            </span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-200 block">
              {current.windspeed} <span className="text-xs font-normal text-slate-500">km/h</span>
            </span>
          </div>
        </div>

        {/* Metric 2: Wind Heading */}
        <div className="bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl flex items-center gap-3 shadow-sm hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Compass size={20} id="compass-metric-icon" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">
              Wind Heading
            </span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-200 block">
              {current.winddirection}° <span className="text-xs font-semibold text-slate-500">{getWindDirection(current.winddirection)}</span>
            </span>
          </div>
        </div>

        {/* Metric 3: Elev / Geo */}
        <div className="bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl flex items-center gap-3 shadow-sm hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Thermometer size={20} id="elevation-metric-icon" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">
              Elevation
            </span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-200 block">
              {selectedCity.elevation ?? '0'} <span className="text-xs font-normal text-slate-500">m</span>
            </span>
          </div>
        </div>

        {/* Metric 4: Day Cycle */}
        <div className="bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl flex items-center gap-3 shadow-sm hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Calendar size={20} id="cycle-metric-icon" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">
              Cycle Mode
            </span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-200 block">
              {current.is_day === 1 ? 'Diurnal' : 'Nocturnal'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
