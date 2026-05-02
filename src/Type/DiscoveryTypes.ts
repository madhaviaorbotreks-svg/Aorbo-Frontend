export enum Status {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  PUBLISHED = 'PUBLISHED'
}

export enum ThemeType {
  SEASONAL = 'SEASONAL',
  CAMPAIGN = 'CAMPAIGN',
  PROMOTIONAL = 'PROMOTIONAL',
  EVENT = 'EVENT'
}

export enum Season {
  WINTER = 'WINTER',
  SUMMER = 'SUMMER',
  MONSOON = 'MONSOON',
  AUTUMN = 'AUTUMN',
  SPRING = 'SPRING'
}

export interface DiscoveryContent {
  id: string;
  category: 'WhatsNew' | 'TopTreks' | 'TrekShorts';
  title: string;
  description?: string;
  image_url?: string;
  video_url?: string;
  trek_id?: number;
  status: Status;
  priority: number;
  published_at?: string;
  expires_at?: string;
  metadata?: any;
  created_at?: string;
  updated_at?: string;
}

export interface TrekForecast {
  id: string;
  season: Season;
  destination: string;
  region: string;
  title?: string;
  description?: string;
  weather_summary?: string;
  safety_advisory?: string;
  packing_tips?: string[];
  forecast_image?: string;
  icon_image?: string;
  season_icon?: string;
  valid_from?: string;
  valid_to?: string;
  container_style?: {
    width: number;
    borderRadius: number;
    backgroundColor: string;
  };
  image_dimensions?: {
    forecastWidth: number;
    forecastHeight: number;
    borderRadius: number;
    iconWidth: number;
    iconHeight: number;
  };
  text_styles?: {
    titleFontSize: number;
    normalFontSize: number;
  };
  recommended_treks?: any;
  weather_info?: any;
  tips?: any;
  status: Status;
  created_at?: string;
  updated_at?: string;
}

export interface HomeTheme {
  id: string;
  name: string;
  type: ThemeType;
  title: string;
  subtitle?: string;
  description?: string;
  background_image?: string;
  background_color?: string;
  text_color?: string;
  featured_treks?: any;
  cta_text?: string;
  cta_link?: string;
  status: Status;
  priority: number;
  start_date?: string;
  end_date?: string;
  metadata?: any;
  created_at?: string;
  updated_at?: string;
}
