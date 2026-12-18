export type StationCategory = 'god-pc' | 'pro-pc' | 'ps5' | 'sim-racing' | 'vr' | 'vip-lounge';

export interface GamingStation {
  id: string;
  name: string;
  category: StationCategory;
  hourlyRate: number;
  specs: {
    gpu: string;
    cpu: string;
    ram: string;
    display: string;
    peripherals: string;
    seat: string;
  };
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  currentGamer?: string;
  activeUntil?: string;
  image: string;
  features: string[];
}

export type GameCategory =
  | 'fps'
  | 'racing'
  | 'fighting'
  | 'battle-royale'
  | 'rpg-aaa'
  | 'sports'
  | 'party';

export type GamePlatform = 'PS4' | 'PS5';

export interface Game {
  id: string;
  title: string;
  category: GameCategory;
  platforms: GamePlatform[];
  cover: string;
  isTrending: boolean;
  isNewDrop: boolean;
  isSoldOut?: boolean;
  description: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'drinks' | 'bites' | 'burgers' | 'combos';
  price: number;
  isPopular: boolean;
  isSoldOut: boolean;
  description: string;
  tag: string;
  stockQty?: number;
}

export interface BookingAddon {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Booking {
  id: string;
  gamerName: string;
  gamerTag?: string;
  phone: string;
  email: string;
  stationId: string;
  stationName: string;
  stationCategory: StationCategory;
  date: string;
  timeSlot: string;
  durationHours: number;
  foodItems: BookingAddon[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  status: 'confirmed' | 'active' | 'completed' | 'cancelled';
  passPin: string;
  createdAt: string;
  specialRequests?: string;
}

export interface Reservation {
  id: string;
  phone: string;
  gamerName: string | null;
  gamerTag: string | null;
  stationId: string;
  stationName: string;
  date: string;
  timeSlot: string;
  durationHours: number;
  status: Booking['status'] | 'held';
  passPin: string | null;
  created_at?: string;
  createdAt: string;
  playerCount?: number;
  bookingFee?: number;
  sessionStartedAt?: string | null;
  sessionPausedAt?: string | null;
  sessionEndedAt?: string | null;
  paymentMethod?: string | null;
  receiptId?: string | null;
  userId?: string | null;
  foodItems?: BookingAddon[];
  discountAmount?: number;
  specialRequests?: string | null;
}

export interface Tournament {
  id: string;
  title: string;
  game: string;
  date: string;
  time: string;
  prizePool: string;
  entryFee: string;
  format: string;
  maxSlots: number;
  registeredSlots: number;
  badge: string;
  status: 'upcoming' | 'live' | 'completed';
}

export interface CafeStats {
  totalRevenue: number;
  totalBookings: number;
  activeRigs: number;
  occupancyPercent: number;
}
