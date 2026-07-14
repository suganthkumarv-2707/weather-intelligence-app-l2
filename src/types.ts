export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  admin1?: string;
  country?: string;
  timezone?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms?: number;
}

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  is_day: number;
  time: string;
}

export interface DailyForecast {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weathercode: number[];
  precipitation_sum?: number[];
  windspeed_10m_max?: number[];
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_weather?: CurrentWeather;
  daily?: DailyForecast;
}

export interface WeatherCondition {
  label: string;
  iconName: string;
  bgGradient: string;
  description: string;
}

export interface RecommendationItem {
  title: string;
  rating: number; // 0 to 10 scale or percentage
  status: 'excellent' | 'good' | 'moderate' | 'poor';
  message: string;
  colorClass: string;
}

export interface WeatherIntelligence {
  overallScore: number;
  travelRecommendation: string;
  wardrobe: string;
  activities: RecommendationItem[];
}
