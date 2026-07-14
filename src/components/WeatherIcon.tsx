import React from 'react';
import { 
  Sun, 
  Moon, 
  Cloud, 
  CloudSun, 
  CloudMoon, 
  CloudRain, 
  CloudDrizzle, 
  CloudLightning, 
  CloudSnow, 
  Wind, 
  CloudFog, 
  HelpCircle,
  Thermometer,
  Droplets,
  Compass,
  AlertTriangle,
  Sparkles,
  Shirt,
  CalendarCheck2,
  TrendingUp,
  Map,
  MapPin,
  Heart
} from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
  id?: string;
}

export default function WeatherIcon({ name, className = '', size = 24, id }: WeatherIconProps) {
  const props = { className, size, id };
  
  switch (name) {
    case 'Sun':
      return <Sun {...props} />;
    case 'Moon':
      return <Moon {...props} />;
    case 'Cloud':
      return <Cloud {...props} />;
    case 'CloudSun':
      return <CloudSun {...props} />;
    case 'CloudMoon':
      return <CloudMoon {...props} />;
    case 'CloudRain':
      return <CloudRain {...props} />;
    case 'CloudDrizzle':
      return <CloudDrizzle {...props} />;
    case 'CloudLightning':
      return <CloudLightning {...props} />;
    case 'CloudSnow':
      return <CloudSnow {...props} />;
    case 'Wind':
      return <Wind {...props} />;
    case 'CloudFog':
      return <CloudFog {...props} />;
    case 'Thermometer':
      return <Thermometer {...props} />;
    case 'Droplets':
      return <Droplets {...props} />;
    case 'Compass':
      return <Compass {...props} />;
    case 'AlertTriangle':
      return <AlertTriangle {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'Shirt':
      return <Shirt {...props} />;
    case 'CalendarCheck2':
      return <CalendarCheck2 {...props} />;
    case 'TrendingUp':
      return <TrendingUp {...props} />;
    case 'Map':
      return <Map {...props} />;
    case 'MapPin':
      return <MapPin {...props} />;
    case 'Heart':
      return <Heart {...props} />;
    default:
      return <HelpCircle {...props} />;
  }
}
