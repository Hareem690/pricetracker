
export enum Store {
  AMAZON = 'Amazon',
  EBAY = 'eBay',
  ALIEXPRESS = 'AliExpress',
  ALIBABA = 'Alibaba',
  JUMIA = 'Jumia',
  UBUY = 'Ubuy',
  TILYEXPRESS = 'TilyExpress',
}

export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
}

export const CurrencySymbols: Record<Currency, string> = {
  [Currency.USD]: '$',
  [Currency.EUR]: '€',
  [Currency.GBP]: '£',
};

export const ExchangeRates: Record<Currency, number> = {
  [Currency.USD]: 1.0,
  [Currency.EUR]: 0.92,
  [Currency.GBP]: 0.79,
};

export interface Product {
  id: string;
  name: string;
  url: string;
  store: Store;
  currentPrice: number; // Base price in USD
  previousPrice: number; // Base price in USD
  targetPrice: number; // User target in USD
  image: string;
  trackedAt: number;
}

export interface Reminder {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  title: string;
  note?: string;
}

export enum ViewMode {
  TRACKER = 'tracker',
  CALENDAR = 'calendar',
}

/**
 * Veo Video Generation Types
 * Used by PromptForm and geminiService
 */
export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
}

export enum Resolution {
  P720 = '720p',
  P1080 = '1080p',
}

export enum VeoModel {
  VEO = 'veo-3.1-generate-preview',
  VEO_FAST = 'veo-3.1-fast-generate-preview',
}

export enum GenerationMode {
  TEXT_TO_VIDEO = 'Text to Video',
  FRAMES_TO_VIDEO = 'Frames to Video',
  REFERENCES_TO_VIDEO = 'References to Video',
  EXTEND_VIDEO = 'Extend Video',
}

export interface ImageFile {
  file: File;
  base64: string;
}

export interface VideoFile {
  file: File;
  base64: string;
}

export interface GenerateVideoParams {
  prompt: string;
  model: VeoModel;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  mode: GenerationMode;
  startFrame?: ImageFile | null;
  endFrame?: ImageFile | null;
  referenceImages?: ImageFile[];
  styleImage?: ImageFile | null;
  inputVideo?: VideoFile | null;
  inputVideoObject?: any; // Video object from @google/genai
  isLooping?: boolean;
}
