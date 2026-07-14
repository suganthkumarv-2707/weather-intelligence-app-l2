import { WeatherCondition, CurrentWeather, DailyForecast, WeatherIntelligence, RecommendationItem } from '../types';

/**
 * Returns weather classification details based on WMO codes
 */
export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  switch (code) {
    case 0:
      return {
        label: 'Clear Sky',
        iconName: isDay ? 'Sun' : 'Moon',
        bgGradient: isDay 
          ? 'from-amber-400 to-orange-500 text-amber-950' 
          : 'from-slate-800 to-indigo-950 text-indigo-100',
        description: 'Perfect, clear weather conditions.'
      };
    case 1:
    case 2:
    case 3:
      return {
        label: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
        iconName: code === 3 ? 'Cloud' : (isDay ? 'CloudSun' : 'CloudMoon'),
        bgGradient: 'from-blue-400 to-slate-500 text-slate-900',
        description: code === 3 ? 'Thick cloud cover blocking sunlight.' : 'A blend of sunshine and clouds.'
      };
    case 45:
    case 48:
      return {
        label: 'Foggy',
        iconName: 'CloudFog',
        bgGradient: 'from-gray-300 to-slate-400 text-slate-800',
        description: 'Reduced visibility due to fog or mist.'
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        iconName: 'CloudDrizzle',
        bgGradient: 'from-slate-300 to-blue-400 text-blue-950',
        description: 'Continuous light drizzling rain.'
      };
    case 56:
    case 57:
    case 66:
    case 67:
      return {
        label: 'Freezing Drizzle',
        iconName: 'CloudSnow',
        bgGradient: 'from-sky-300 to-indigo-400 text-indigo-950',
        description: 'Freezing atmospheric precipitation.'
      };
    case 61:
    case 63:
    case 65:
      return {
        label: code === 61 ? 'Light Rain' : code === 63 ? 'Moderate Rain' : 'Heavy Rain',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-500 to-indigo-600 text-white',
        description: 'Rainy conditions. Keep your rain gears ready.'
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: 'Snowfall',
        iconName: 'CloudSnow',
        bgGradient: 'from-sky-100 to-blue-300 text-blue-950',
        description: 'Snowy conditions with cold temperatures.'
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain Showers',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-400 to-cyan-600 text-white',
        description: 'Sudden rain showers. Expect brief periods of wet weather.'
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        iconName: 'CloudSnow',
        bgGradient: 'from-blue-200 to-sky-400 text-sky-950',
        description: 'Brief, heavy snow showers.'
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgGradient: 'from-purple-800 to-slate-900 text-purple-100',
        description: 'Severe weather with active lightning and thunder.'
      };
    default:
      return {
        label: 'Unknown',
        iconName: 'HelpCircle',
        bgGradient: 'from-gray-400 to-gray-600 text-white',
        description: 'Weather conditions are currently undetermined.'
      };
  }
}

/**
 * Weather Intelligence Algorithm:
 * Evaluates combined current and multi-day data to construct travel-planning recommendations.
 */
export function generateWeatherIntelligence(
  current: CurrentWeather,
  daily: DailyForecast
): WeatherIntelligence {
  const temp = current.temperature;
  const wind = current.windspeed;
  const code = current.weathercode;

  // 1. Analyze 7-day outlook for safety & warnings
  const anyStorms = daily.weathercode.some(c => [95, 96, 99].includes(c));
  const anyHeavyRain = daily.weathercode.some(c => [65, 82].includes(c));
  const anySnow = daily.weathercode.some(c => [71, 73, 75, 85, 86].includes(c));
  
  // Calculate avg max temperature over the week
  const avgMaxTemp = daily.temperature_2m_max.reduce((a, b) => a + b, 0) / daily.temperature_2m_max.length;
  const avgMinTemp = daily.temperature_2m_min.reduce((a, b) => a + b, 0) / daily.temperature_2m_min.length;

  // Let's compute individual rating scores (0 - 10)
  
  // Outdoor Activities (Hikes, sports, park)
  // Penalized by extreme temperatures, precipitation, wind, thunderstorms
  let outdoorScore = 10;
  let outdoorMsg = 'Excellent conditions for parks, hikes, and recreation.';
  if (temp > 35 || temp < 5) outdoorScore -= 4;
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) outdoorScore -= 5;
  if ([95, 96, 99].includes(code)) outdoorScore -= 8;
  if (wind > 30) outdoorScore -= 2;
  
  if (outdoorScore < 3) {
    outdoorMsg = 'Outdoor activities are strongly discouraged. Thunderstorms, heavy rain, or extreme cold detected.';
  } else if (outdoorScore < 6) {
    outdoorMsg = 'Moderate conditions. Indoor settings or short activities near shelter are advised.';
  } else if (outdoorScore < 8.5) {
    outdoorMsg = 'Good weather. Great for light walks, but bring a light cover or watch for sudden changes.';
  }
  outdoorScore = Math.max(0, Math.min(10, outdoorScore));

  // Commuting & Travel Safety
  let travelScore = 10;
  let travelMsg = 'Optimal conditions. Highways and airports are operating normally.';
  if (code >= 45 && code <= 48) { // Fog
    travelScore -= 4;
    travelMsg = 'Dense fog alert. Commutes may experience low visibility delays. Drive with extra caution.';
  } else if ([95, 96, 99].includes(code)) { // Thunderstorms
    travelScore -= 7;
    travelMsg = 'Thunderstorm hazard. Potential flight delays, waterlogging, or traffic pileups. post-pone non-essential travel.';
  } else if ([63, 65, 81, 82].includes(code)) { // Heavy rain
    travelScore -= 5;
    travelMsg = 'Heavy downpour. Reduced road grip and minor flooding risk in low-lying zones.';
  } else if (anyStorms) {
    travelScore -= 2;
    travelMsg = 'Caution: Storms forecasted in the upcoming days. Keep eye on emergency updates.';
  }
  travelScore = Math.max(0, Math.min(10, travelScore));

  // Sightseeing & Outdoors Suitability
  let tourismScore = 10;
  let tourismMsg = 'Ideal for sightseeing, city strolls, and architectural tours.';
  if (temp > 38) {
    tourismScore -= 5;
    tourismMsg = 'Excessive heat advisory. Prefer indoor air-conditioned museums or malls.';
  } else if (temp < 0) {
    tourismScore -= 6;
    tourismMsg = 'Freezing temperatures. Frostbite hazard if outside too long. Opt for indoor explorations.';
  } else if ([51, 53, 55, 61, 63, 65].includes(code)) {
    tourismScore -= 4;
    tourismMsg = 'Soggy day. Perfect for visiting coffee shops, galleries, and botanical glasshouses.';
  }
  tourismScore = Math.max(0, Math.min(10, tourismScore));

  // Wardrobe Generator
  let wardrobe = '';
  if (temp >= 30) {
    wardrobe = 'Loose, light-colored cotton clothing. Grab UV sunglasses and high-SPF sunscreen.';
  } else if (temp >= 20 && temp < 30) {
    wardrobe = 'Smart-casual summer apparel. A simple t-shirt, shorts/breathable trousers, and hats are perfect.';
  } else if (temp >= 10 && temp < 20) {
    wardrobe = 'Mild layer combo. Long sleeves, a light jacket, pullover, or trench coat.';
  } else if (temp >= 0 && temp < 10) {
    wardrobe = 'Fleece jackets, thick hoodies, sweaters, and closed shoes. Wrap a light scarf.';
  } else {
    wardrobe = 'Heavy winter parka, thermal inner-layers, woollen gloves, beanies, and insulated boots.';
  }

  if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
    wardrobe += ' Don’t forget a waterproof umbrella or a windbreaker raincoat.';
  }

  // Helper status categorizer
  const getStatus = (score: number): 'excellent' | 'good' | 'moderate' | 'poor' => {
    if (score >= 8.5) return 'excellent';
    if (score >= 6.5) return 'good';
    if (score >= 4.0) return 'moderate';
    return 'poor';
  };

  const getColorClass = (status: string): string => {
    if (status === 'excellent') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50';
    if (status === 'good') return 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 border-teal-200 dark:border-teal-900/50';
    if (status === 'moderate') return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-900/50';
    return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-900/50';
  };

  // Overall combined index score
  const overallScore = Math.round((outdoorScore + travelScore + tourismScore) / 3 * 10);

  // Dynamic short travel guidance
  let travelRecommendation = '';
  if (overallScore >= 80) {
    travelRecommendation = 'Excellent week for transit, outdoor travels, and sightseeing. Safe and stable.';
  } else if (overallScore >= 60) {
    travelRecommendation = 'Favorable weather conditions, though some minor wind/clouds might require light scheduling shifts.';
  } else if (overallScore >= 40) {
    travelRecommendation = 'Moderate caution recommended. Keep check of rainfall and carry protective rainwear / light jackets.';
  } else {
    travelRecommendation = 'Travel disrupted or hazardous due to weather forces (Severe Storms, Heavy Rainfall, or Intense Cold). Limit outdoor exposures.';
  }

  const activities: RecommendationItem[] = [
    {
      title: 'Outdoor Activities & Sports',
      rating: outdoorScore,
      status: getStatus(outdoorScore),
      message: outdoorMsg,
      colorClass: getColorClass(getStatus(outdoorScore))
    },
    {
      title: 'Transit & Flight Logistics',
      rating: travelScore,
      status: getStatus(travelScore),
      message: travelMsg,
      colorClass: getColorClass(getStatus(travelScore))
    },
    {
      title: 'Tourism & Exploration',
      rating: tourismScore,
      status: getStatus(tourismScore),
      message: tourismMsg,
      colorClass: getColorClass(getStatus(tourismScore))
    }
  ];

  return {
    overallScore,
    travelRecommendation,
    wardrobe,
    activities
  };
}
