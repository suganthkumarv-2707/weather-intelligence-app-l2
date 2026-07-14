import React, { useState } from 'react';
import { DailyForecast } from '../types';
import { getWeatherCondition } from '../utils/weather';
import WeatherIcon from './WeatherIcon';
import { Calendar, BarChart3, Grid, ChevronRight, AlertCircle } from 'lucide-react';

interface ForecastSectionProps {
  daily: DailyForecast;
  isFahrenheit: boolean;
}

export default function ForecastSection({ daily, isFahrenheit }: ForecastSectionProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'chart'>('cards');

  const formatTemp = (celsius: number) => {
    if (isFahrenheit) {
      const f = (celsius * 9) / 5 + 32;
      return `${Math.round(f)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  const getDayName = (dateStr: string, index: number) => {
    if (index === 0) return 'Today';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const getFormattedDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Prepare custom SVG trend chart dimensions and path calculations
  const maxTemps = daily.temperature_2m_max;
  const minTemps = daily.temperature_2m_min;
  
  const absoluteMax = Math.max(...maxTemps);
  const absoluteMin = Math.min(...minTemps);
  const tempRange = absoluteMax - absoluteMin || 1; // avoid divide by zero

  // Normalize points into a viewBox of 700x160
  // Margins: top=25, bottom=25, left=40, right=40
  const width = 700;
  const height = 160;
  const paddingX = 50;
  const paddingY = 25;

  const getCoordinates = (temps: number[]) => {
    const stepX = (width - paddingX * 2) / (temps.length - 1);
    const plotHeight = height - paddingY * 2;
    
    return temps.map((temp, index) => {
      const x = paddingX + index * stepX;
      // Invert Y because SVG coordinates start from top-left (0,0)
      const ratio = (temp - absoluteMin) / tempRange;
      const y = height - paddingY - (ratio * plotHeight);
      return { x, y, val: temp };
    });
  };

  const maxPoints = getCoordinates(maxTemps);
  const minPoints = getCoordinates(minTemps);

  // Convert points array to SVG path commands
  const makePath = (points: { x: number; y: number }[]) => {
    return points.reduce((path, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
    }, '');
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl transition-all duration-300">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Calendar size={20} className="text-blue-500" />
            7-Day Intelligent Forecast
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Weekly meteorological modeling and maximum/minimum thermal thresholds.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-850 p-1 rounded-xl self-start sm:self-auto">
          <button
            id="view-mode-cards-btn"
            onClick={() => setViewMode('cards')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'cards'
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Grid size={14} />
            Structured Cards
          </button>
          <button
            id="view-mode-chart-btn"
            onClick={() => setViewMode('chart')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'chart'
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <BarChart3 size={14} />
            Thermal Trend Curve
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {daily.time.map((time, idx) => {
            const condition = getWeatherCondition(daily.weathercode[idx]);
            const maxTemp = daily.temperature_2m_max[idx];
            const minTemp = daily.temperature_2m_min[idx];

            return (
              <div
                key={time}
                className="bg-slate-50/50 dark:bg-slate-800/20 hover:bg-slate-50 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-4 flex flex-col items-center justify-between text-center transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md group"
                id={`forecast-card-day-${idx}`}
              >
                {/* Day name & Month */}
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    {getDayName(time, idx)}
                  </span>
                  <span className="text-[10px] text-slate-500 block font-semibold">
                    {getFormattedDate(time)}
                  </span>
                </div>

                {/* Weather graphic icon */}
                <div className="my-4 p-3 rounded-full bg-white dark:bg-slate-800/50 border border-slate-100/50 dark:border-slate-700/30 group-hover:scale-110 transition-transform duration-300">
                  <WeatherIcon name={condition.iconName} className="text-blue-500 dark:text-blue-400" size={26} />
                </div>

                {/* Temp threshold range */}
                <div className="w-full">
                  <span className="text-xs text-slate-500 block truncate font-medium mb-1.5">
                    {condition.label}
                  </span>
                  <div className="flex items-center justify-center gap-1.5 pt-1 border-t border-slate-100/80 dark:border-slate-800/60">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100">
                      {formatTemp(maxTemp)}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {formatTemp(minTemp)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Trend SVG Curve Visualization */
        <div className="w-full overflow-x-auto select-none no-scrollbar">
          <div className="min-w-[640px] p-2">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto overflow-visible"
              id="forecast-svg-trendline-chart"
            >
              {/* Definitions for Gradients */}
              <defs>
                <linearGradient id="maxGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="minGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Horizontal Guidelines */}
              <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#e2e8f0" strokeDasharray="3,3" className="dark:stroke-slate-800" />
              <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="#e2e8f0" strokeDasharray="3,3" className="dark:stroke-slate-800" />
              <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#e2e8f0" strokeDasharray="3,3" className="dark:stroke-slate-800" />

              {/* Day Guidelines (Vertical) */}
              {maxPoints.map((p, idx) => (
                <line key={`vline-${idx}`} x1={p.x} y1={paddingY} x2={p.x} y2={height - paddingY} stroke="#f1f5f9" className="dark:stroke-slate-800/40" />
              ))}

              {/* Areas Under Curves */}
              <path
                d={`${makePath(maxPoints)} L ${maxPoints[maxPoints.length - 1].x} ${height - paddingY} L ${maxPoints[0].x} ${height - paddingY} Z`}
                fill="url(#maxGradient)"
              />
              <path
                d={`${makePath(minPoints)} L ${minPoints[minPoints.length - 1].x} ${height - paddingY} L ${minPoints[0].x} ${height - paddingY} Z`}
                fill="url(#minGradient)"
              />

              {/* Max High Polyline */}
              <path
                d={makePath(maxPoints)}
                fill="none"
                stroke="#f97316"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Min Low Polyline */}
              <path
                d={makePath(minPoints)}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Max Temp Nodes and Labels */}
              {maxPoints.map((p, idx) => (
                <g key={`max-node-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill="#ffffff"
                    stroke="#f97316"
                    strokeWidth="3"
                  />
                  <text
                    x={p.x}
                    y={p.y - 10}
                    textAnchor="middle"
                    fontSize="11px"
                    fontWeight="800"
                    fill="#ea580c"
                    className="dark:fill-orange-400"
                  >
                    {formatTemp(p.val)}
                  </text>
                </g>
              ))}

              {/* Min Temp Nodes and Labels */}
              {minPoints.map((p, idx) => (
                <g key={`min-node-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill="#ffffff"
                    stroke="#3b82f6"
                    strokeWidth="3"
                  />
                  <text
                    x={p.x}
                    y={p.y + 18}
                    textAnchor="middle"
                    fontSize="11px"
                    fontWeight="800"
                    fill="#1d4ed8"
                    className="dark:fill-blue-400"
                  >
                    {formatTemp(p.val)}
                  </text>
                </g>
              ))}

              {/* Weekday Axis labels */}
              {maxPoints.map((p, idx) => (
                <text
                  key={`axis-lbl-${idx}`}
                  x={p.x}
                  y={height - 2}
                  textAnchor="middle"
                  fontSize="11px"
                  fontWeight="700"
                  fill="#94a3b8"
                >
                  {getDayName(daily.time[idx], idx)}
                </text>
              ))}
            </svg>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs text-slate-400 px-2 justify-center">
            <AlertCircle size={14} />
            <span>Interactive graph models the trendline envelope between daytime thermal peaks and night coolings.</span>
          </div>
        </div>
      )}
    </div>
  );
}
