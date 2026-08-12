export type TabType = 'discover' | 'plan' | 'active' | 'journal' | 'wanderwall' | 'community';

export type ActivityCategory = 
  | 'Trekking' 
  | 'Cycling' 
  | 'Sports' 
  | 'Volunteering' 
  | 'Photography walks' 
  | 'Outdoor activities';

export type ActivityDifficulty = 'Easy' | 'Moderate' | 'Challenging' | 'Hard' | 'All Levels';

export interface CommunityActivity {
  id: string;
  title: string;
  category: ActivityCategory;
  location: string;
  destinationId?: string;
  date: string;
  time: string;
  joinedCount: number;
  maxParticipants: number;
  difficulty?: ActivityDifficulty;
  description: string;
  organizerName: string;
  organizerAvatar: string;
  organizerRole?: string;
  isJoined?: boolean;
  meetingPoint?: string;
  participants?: {
    name: string;
    avatar: string;
  }[];
}

export interface CommunityAnswer {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorStatus: 'Local Guide' | 'Currently Travelling' | 'Past Traveler' | 'Planning Trip' | 'AI Ambassador' | 'Local Resident' | 'Local Expert';
  date: string;
  content: string;
  upvotes: number;
  isBestAnswer?: boolean;
}

export interface CommunityQuestion {
  id: string;
  placeId: string;
  authorName: string;
  authorAvatar: string;
  authorStatus: 'Currently Travelling' | 'Planning Trip' | 'Local Resident';
  date: string;
  title: string;
  details: string;
  category: 'Food & Dining' | 'Transport & Passes' | 'Safety & Stays' | 'Hidden Gems' | 'Meetups & Buddies' | 'General';
  answers: CommunityAnswer[];
  views: number;
}

export interface CommunityChatMessage {
  id: string;
  placeId: string;
  senderName: string;
  senderAvatar: string;
  senderStatus: 'In Town Now' | 'Planning Trip' | 'Local Expert' | 'AI Concierge';
  timestamp: string;
  text: string;
  photoUrl?: string;
  likes?: number;
  locationTag?: string;
}

export interface DestinationCommunity {
  id: string;
  placeName: string;
  country: string;
  coverImage: string;
  tagline: string;
  membersCount: number;
  activeNowCount: number;
  isJoined: boolean;
  userTravelStatus?: 'Travelling Now' | 'Planning Trip' | 'Interested';
  tags: string[];
  questions: CommunityQuestion[];
  chatMessages: CommunityChatMessage[];
  activities?: CommunityActivity[];
}

export interface WanderPost {
  id: string;
  img: string;
  place: string;
  user: string;
  caption: string;
  likes: number;
  verified: boolean;
  date?: string;
}

export type CurrencyType = 'USD' | 'JPY' | 'EUR' | 'GBP' | 'INR';

export interface CurrencyConfig {
  code: CurrencyType;
  symbol: string;
  rateToUSD: number; // e.g., 1 USD = 155 JPY
}

export type CategoryType = 'Stay' | 'Dining' | 'Travel' | 'Sights';

export interface ItineraryItem {
  id: string;
  dayNumber: number;
  time: string;
  title: string;
  category: CategoryType;
  description: string;
  location: string;
  costUSD: number;
  image?: string;
  lat?: number;
  lng?: number;
  userPhotos?: string[];
}

export interface TripMemoryPhoto {
  id: string;
  url: string; // base64 or photo URL
  caption: string;
  dateAdded: string;
  location?: string;
  dayNumber?: number;
  activityId?: string;
  isFavorite?: boolean;
}

export interface TripDay {
  dayNumber: number;
  title: string;
}

export interface FieldObjective {
  id: string;
  title: string;
  description: string;
  tag: 'Discovery' | 'Cultural' | 'Photography' | 'Culinary' | 'Adventure';
  xp: number;
  completed: boolean;
}

export interface TripJournal {
  id: string;
  title: string;
  dates: string;
  startDate?: string;
  endDate?: string;
  targetBudgetUSD?: number;
  days: TripDay[];
  items: ItineraryItem[];
  objectives: FieldObjective[];
  memories?: TripMemoryPhoto[];
  currentDay: number;
  activeLocation: string;
  mapImage: string;
  routeMapImage: string;
  centerLat?: number;
  centerLng?: number;
  weather: {
    tempC: number;
    condition: string;
  };
  timeZoneOffsetHours: number; // e.g. +9 for JST
  timeZoneLabel: string; // e.g. "Kyoto, Japan (JST)"
}

export interface TravelerReview {
  id: string;
  userName?: string;
  authorName?: string;
  userAvatar?: string;
  authorAvatar?: string;
  rating: number; // 1-5
  date: string;
  travelStyle: string; // e.g. "Solo Wanderer", "Photographer", "Cultural Enthusiast"
  title: string;
  comment: string;
  photos?: string[];
  helpfulCount: number;
}

export interface PlaceCommunityData {
  placeName: string;
  rating: number;
  reviewCount: number;
  communityPhotos: string[];
  reviews: TravelerReview[];
  insiderTips: string[];
}

export interface CuratedEscape {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  vibeCategory: VibeCategory;
  description: string;
  image: string;
  bgVideo?: string;
  tags: string[];
  location: string;
  regionContext: string;
  mapThumb: string;
  journalStory?: string;
  fullJournalData?: Partial<TripJournal>;
  communityData?: PlaceCommunityData;
}

export type VibeTheme = 'alpine' | 'tokyo' | 'coastal' | 'zen' | 'paper';

export type VibeCategory = 
  | 'All' 
  | 'Ecotourism'
  | 'Zen'
  | 'Cyberpunk'
  | 'Coastal'
  | 'Historic'
  | 'Alpine'
  | 'Ecotourism & Sustainable'
  | 'Botanical & Zen' 
  | 'Metropolitan Cyberpunk' 
  | 'Coastal Slow Living' 
  | 'Historic & Architectural' 
  | 'Alpine & Wilderness' 
  | 'Gastronomy & Artisanal'
  | 'Desert & Mystique';

export type DiscoverViewMode = 'swipe' | 'masonry';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  actionData?: {
    type: 'add_activity';
    activity: ItineraryItem;
  };
}

