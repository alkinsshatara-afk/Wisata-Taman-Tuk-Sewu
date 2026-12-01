export interface TableFetchState<T> {
  data: T;
  loading: boolean;
  error: string | null;
}

export interface SiteProfileData {
  id: string;
  siteName: string;
  tagline: string;
  description: string;
  history: string;
  originStory: string;
  address: string;
  plusCode: string;
  mapsUrl: string;
  heroImageUrl: string | null;
  aboutImageUrl: string | null;
}

export interface FacilityRecord {
  id: string;
  name: string;
  category: string;
  description: string;
  detailInfo: string;
  imageUrl: string | null;
  sortOrder: number;
}

export interface TicketPriceRecord {
  id: string;
  name: string;
  criteria: string;
  priceIdr: number | null;
  formattedPrice: string;
  unit: string;
  notes: string;
  sortOrder: number;
}

export interface OperatingHourRecord {
  id: string;
  dayLabel: string;
  hoursLabel: string;
  isClosed: boolean;
  notes: string;
  sortOrder: number;
}

export interface SocialLinkRecord {
  id: string;
  platform: string;
  label: string;
  value: string;
  url: string;
  sortOrder: number;
}

export interface GalleryRecord {
  id: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string | null;
  mediaType: 'image' | 'video';
  sortOrder: number;
}

export type SupabaseTableKey =
  | 'site_profile'
  | 'facilities'
  | 'ticket_prices'
  | 'operating_hours'
  | 'social_links'
  | 'gallery';

export interface TukSewuDatabaseState {
  site_profile: TableFetchState<SiteProfileData | null>;
  facilities: TableFetchState<FacilityRecord[]>;
  ticket_prices: TableFetchState<TicketPriceRecord[]>;
  operating_hours: TableFetchState<OperatingHourRecord[]>;
  social_links: TableFetchState<SocialLinkRecord[]>;
  gallery: TableFetchState<GalleryRecord[]>;
}
