export interface RawItunesLabel {
  label: string;
}

export interface RawItunesImage {
  label: string;
  attributes?: {
    height?: string;
  };
}

export interface RawItunesPrice {
  label: string;
  attributes?: {
    amount?: string;
    currency?: string;
  };
}

export interface RawItunesCategory {
  attributes?: {
    'im:id'?: string;
    term?: string;
    scheme?: string;
    label?: string;
  };
}

export interface RawItunesLink {
  attributes?: {
    rel?: string;
    type?: string;
    href?: string;
  };
}

export interface RawItunesId {
  label: string;
  attributes?: {
    'im:id'?: string;
  };
}

export interface RawItunesReleaseDate {
  label: string;
  attributes?: {
    label?: string;
  };
}

export interface RawItunesArtist {
  label: string;
  attributes?: {
    href?: string;
  };
}

export interface RawItunesEntry {
  id?: RawItunesId;
  'im:name'?: RawItunesLabel;
  'im:artist'?: RawItunesArtist;
  'im:image'?: RawItunesImage[];
  'im:price'?: RawItunesPrice;
  'im:itemCount'?: RawItunesLabel;
  'im:releaseDate'?: RawItunesReleaseDate;
  category?: RawItunesCategory;
  link?: RawItunesLink | RawItunesLink[];
  rights?: RawItunesLabel;
  title?: RawItunesLabel;
}

export interface RawItunesFeedResponse {
  feed?: {
    entry?: RawItunesEntry[] | RawItunesEntry;
    updated?: RawItunesLabel;
  };
}

export interface RawItunesLookupResult {
  wrapperType?: string;
  kind?: string;
  collectionId?: number;
  trackId?: number;
  trackName?: string;
  artistName?: string;
  trackNumber?: number;
  trackTimeMillis?: number;
  previewUrl?: string;
  trackViewUrl?: string;
}

export interface RawItunesLookupResponse {
  resultCount?: number;
  results?: RawItunesLookupResult[];
}
