'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { GamingStation, Game, FoodItem, Booking, Tournament, CafeStats, BookingAddon, Reservation } from '@/types';
import { OPENING_HOURS } from '@/lib/place';
import { calculateBookingAmounts } from '@/lib/booking-pricing';

interface GamingContextType {
  stations: GamingStation[];
  games: Game[];
  foodMenu: FoodItem[];
  bookings: Booking[];
  tournaments: Tournament[];
  stats: CafeStats;
  announcementText: string;
  setAnnouncementText: (text: string) => void;
  addStation: (station: Omit<GamingStation, 'id'>) => void;
  updateStation: (id: string, updates: Partial<GamingStation>) => void;
  deleteStation: (id: string) => void;
  addGame: (game: Omit<Game, 'id'>) => void;
  updateGame: (id: string, updates: Partial<Game>) => void;
  deleteGame: (id: string) => void;
  addFoodItem: (item: Omit<FoodItem, 'id'>) => void;
  updateFoodItem: (id: string, updates: Partial<FoodItem>) => void;
  deleteFoodItem: (id: string) => void;
  createBooking: (bookingData: {
    gamerName: string;
    phone: string;
    email: string;
    stationId: string;
    date: string;
    timeSlot: string;
    durationHours: number;
    playerCount?: number;
    foodItems: BookingAddon[];
    discountCode?: string;
    specialRequests?: string;
  }) => Promise<Booking>;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  cancelBooking: (id: string) => void;
  selectedStationForBooking: GamingStation | null;
  setSelectedStationForBooking: (station: GamingStation | null) => void;
  isBookingModalOpen: boolean;
  setIsBookingModalOpen: (open: boolean) => void;
  lastCreatedBooking: Booking | null;
  setLastCreatedBooking: (booking: Booking | null) => void;
  isTicketModalOpen: boolean;
  setIsTicketModalOpen: (open: boolean) => void;
  resetToDefaultData: () => void;
}

const defaultStations: GamingStation[] = [
  {
    id: 'station-god-01',
    name: 'PC 01: RTX 4090 (360Hz)',
    category: 'god-pc',
    hourlyRate: 180,
    specs: {
      gpu: 'RTX 4090 24GB',
      cpu: 'Intel Core i9-14900KS',
      ram: '64GB DDR5',
      display: '25-inch BenQ 360Hz',
      peripherals: 'Wooting 60HE keyboard and Razer mouse',
      seat: 'Secretlab Titan chair',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=80',
    features: ['360Hz display', 'Low ping fiber internet', 'Mechanical keyboard', 'Comfortable chair'],
  },
  {
    id: 'station-god-02',
    name: 'PC 02: RTX 4090 (OLED)',
    category: 'god-pc',
    hourlyRate: 180,
    specs: {
      gpu: 'RTX 4090 24GB',
      cpu: 'AMD Ryzen 9 7950X3D',
      ram: '64GB DDR5',
      display: '27-inch ASUS ROG OLED 240Hz',
      peripherals: 'Logitech G PRO keyboard and Superlight mouse',
      seat: 'Herman Miller Embody chair',
    },
    status: 'occupied',
    currentGamer: 'CYBER_WOLF',
    activeUntil: '14:30',
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80',
    features: ['OLED screen', 'Fast wireless mouse', 'Noise cancelling headset', 'Discord ready'],
  },
  {
    id: 'station-pro-03',
    name: 'PC 03: RTX 4070 Ti (280Hz)',
    category: 'pro-pc',
    hourlyRate: 120,
    specs: {
      gpu: 'RTX 4070 Ti Super 16GB',
      cpu: 'AMD Ryzen 7 7800X3D',
      ram: '32GB DDR5',
      display: '27-inch Alienware 280Hz IPS',
      peripherals: 'SteelSeries mechanical keyboard and mouse',
      seat: 'Noblechairs gaming chair',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1000&q=80',
    features: ['280Hz screen', 'Great for Valorant and CS2', 'Mechanical keyboard', 'Fast connection'],
  },
  {
    id: 'station-ps5-04',
    name: 'PS5 POD 04: 65-inch OLED',
    category: 'ps5',
    hourlyRate: 140,
    specs: {
      gpu: 'Sony PS5 Pro Console',
      cpu: 'AMD Zen 2 Octa-Core',
      ram: '16GB GDDR6',
      display: '65-inch LG 4K OLED 120Hz',
      peripherals: '2 DualSense controllers',
      seat: 'Large plush sofa couch',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1000&q=80',
    features: ['Two controllers included', 'PS4 and PS5 games on disc', 'Sofa seating', 'Big screen gaming'],
  },
  {
    id: 'station-sim-05',
    name: 'SIM 05: RACING COCKPIT',
    category: 'sim-racing',
    hourlyRate: 260,
    specs: {
      gpu: 'RTX 4090 Sim PC',
      cpu: 'Intel Core i9-14900KF',
      ram: '64GB DDR5',
      display: 'Triple 32-inch curved screens (240Hz)',
      peripherals: 'Fanatec DD2 wheel and load cell pedals',
      seat: 'Sparco bucket racing seat',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=1000&q=80',
    features: ['Direct drive force feedback', '3 screen wrap view', 'Clutch and paddle shifters', 'Racing bucket seat'],
  },
  {
    id: 'station-vr-06',
    name: 'VR 06: OPEN SPACE BOOTH',
    category: 'vr',
    hourlyRate: 200,
    specs: {
      gpu: 'RTX 4080 Super',
      cpu: 'AMD Ryzen 7 7800X3D',
      ram: '32GB DDR5',
      display: 'Meta Quest 3 512GB 120Hz',
      peripherals: 'Touch pro controllers',
      seat: '5x5 meter padded room',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?auto=format&fit=crop&w=1000&q=80',
    features: ['Full room movement', 'Beat Saber and Half-Life ready', 'Clean sanitized headsets', 'Wireless connection'],
  },
  {
    id: 'station-vip-07',
    name: 'VIP 07: 5-PLAYER PRIVATE ROOM',
    category: 'vip-lounge',
    hourlyRate: 650,
    specs: {
      gpu: '5x RTX 4080 Super PCs',
      cpu: '5x Intel Core i7-14700K',
      ram: '5x 32GB DDR5',
      display: '5x 280Hz screens plus 75-inch TV',
      peripherals: 'Full mechanical sets for 5 players',
      seat: '5 gaming chairs with private lounge',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1000&q=80',
    features: ['Soundproof private room', '5 PCs for full team', 'Big TV for replays', 'Private snack fridge'],
  },
];

// Every title below is a disc we actually keep at the cafe.
// Platforms are limited to PS4 and PS5, and shared titles list both.
type GameSeed = Omit<Game, 'cover' | 'isTrending' | 'isNewDrop'> & {
  trending?: boolean;
  newDrop?: boolean;
};

const gameSeeds: GameSeed[] = [
  { id: 'gta6', title: 'GTA 6', category: 'rpg-aaa', platforms: ['PS5'], trending: true, newDrop: true, description: 'Open-world crime story set in the state of Leonida.' },
  { id: 'fc26', title: 'EA Sports FC 26', category: 'sports', platforms: ['PS4'], trending: true, newDrop: true, description: 'Club football with current squads and career modes.' },
  { id: 'tekken8', title: 'Tekken 8', category: 'fighting', platforms: ['PS5'], trending: true, description: 'One-on-one fighting with the full roster and story mode.' },
  { id: 'gt7', title: 'Gran Turismo 7', category: 'racing', platforms: ['PS4', 'PS5'], trending: true, description: 'Circuit racing with real cars, tuning and licence tests.' },
  { id: 'rdr2', title: 'Red Dead Redemption 2', category: 'rpg-aaa', platforms: ['PS4', 'PS5'], trending: true, description: 'Western open-world story about the Van der Linde gang.' },
  { id: 'spiderman', title: "Marvel's Spider-Man", category: 'rpg-aaa', platforms: ['PS4'], trending: true, description: 'Open-world action as Peter Parker across New York.' },
  { id: 'miles', title: 'Spider-Man: Miles Morales', category: 'rpg-aaa', platforms: ['PS4'], description: 'Short open-world story with Miles Morales in Harlem.' },
  { id: 'gow-ragnarok', title: 'God of War Ragnarok', category: 'rpg-aaa', platforms: ['PS4'], trending: true, description: 'Norse action adventure with Kratos and Atreus.' },
  { id: 'ghost-tsushima', title: 'Ghost of Tsushima', category: 'rpg-aaa', platforms: ['PS4'], trending: true, description: 'Open-world samurai action on Tsushima island.' },
  { id: 'tlou2', title: 'The Last of Us Part II', category: 'rpg-aaa', platforms: ['PS4'], description: 'Story-driven survival action across a ruined America.' },
  { id: 'uncharted4', title: "Uncharted 4: A Thief's End", category: 'rpg-aaa', platforms: ['PS4'], description: 'Treasure hunting adventure with Nathan Drake.' },
  { id: 'wwe2k26', title: 'WWE 2K26', category: 'sports', platforms: ['PS4'], trending: true, newDrop: true, description: 'Pro wrestling with the current WWE roster.' },
  { id: 'bf6', title: 'Battlefield 6', category: 'fps', platforms: ['PS5'], trending: true, newDrop: true, description: 'Large-scale modern warfare with destructible maps.' },
  { id: 'pragmata', title: 'PRAGMATA', category: 'rpg-aaa', platforms: ['PS5'], newDrop: true, description: 'Sci-fi action on the moon with a robot companion.' },
  { id: 're-requiem', title: 'Resident Evil Requiem', category: 'rpg-aaa', platforms: ['PS5'], newDrop: true, description: 'Survival horror in a ruined Raccoon City.' },
  { id: 'acc', title: 'Assetto Corsa Competizione', category: 'racing', platforms: ['PS4', 'PS5'], description: 'GT3 and GT4 racing with realistic handling.' },
  { id: 'f1-24', title: 'F1 24', category: 'racing', platforms: ['PS4'], description: 'Official Formula 1 racing with the 2024 season.' },
  { id: 'crew2', title: 'The Crew 2', category: 'racing', platforms: ['PS4'], description: 'Open-world racing across the United States.' },
  { id: 'motorfest', title: 'The Crew Motorfest', category: 'racing', platforms: ['PS5'], description: 'Open-world racing on the island of Oahu.' },
  { id: 'wreckfest', title: 'Wreckfest', category: 'racing', platforms: ['PS4'], description: 'Demolition derby racing with soft-body damage.' },
  { id: 'nfs-rivals', title: 'Need for Speed Rivals', category: 'racing', platforms: ['PS4'], description: 'Cops versus racers in an open world.' },
  { id: 'nfs-unbound', title: 'Need for Speed Unbound', category: 'racing', platforms: ['PS5'], description: 'Street racing with cartoon effects.' },
  { id: 'asphalt', title: 'Asphalt Legends', category: 'racing', platforms: ['PS5'], description: 'Arcade racing with licensed supercars.' },
  { id: 'my-first-gt', title: 'My First Gran Turismo', category: 'racing', platforms: ['PS5'], description: 'Beginner driving game with simple lessons.' },
  { id: 'forza-h5', title: 'Forza Horizon 5', category: 'racing', platforms: ['PS5'], description: 'Open-world racing across Mexico.' },
  { id: 'cod-mw', title: 'Call of Duty: Modern Warfare', category: 'fps', platforms: ['PS4'], description: 'Modern military shooter with a full campaign.' },
  { id: 'cod-mw-remastered', title: 'Call of Duty: Modern Warfare 2 Campaign Remastered', category: 'fps', platforms: ['PS5'], description: 'Remastered single-player campaign.' },
  { id: 'bf5', title: 'Battlefield V', category: 'fps', platforms: ['PS5'], description: 'World War II squad shooter.' },
  { id: 'delta-force', title: 'Delta Force', category: 'fps', platforms: ['PS5'], description: 'Tactical shooter with large maps and vehicles.' },
  { id: 'far-cry-5', title: 'Far Cry 5', category: 'fps', platforms: ['PS5'], description: 'Open-world shooter in rural Montana.' },
  { id: 'rogue-company', title: 'Rogue Company', category: 'fps', platforms: ['PS5'], description: '4v4 team shooter with mercenaries.' },
  { id: 'tekken7', title: 'Tekken 7', category: 'fighting', platforms: ['PS4'], description: 'One-on-one fighting with the Mishima story.' },
  { id: 'brawlhalla', title: 'Brawlhalla', category: 'fighting', platforms: ['PS5'], description: 'Free-to-play platform fighter.' },
  { id: 'ufc5', title: 'UFC 5', category: 'sports', platforms: ['PS5'], description: 'Mixed martial arts fighting.' },
  { id: 'rocket-league', title: 'Rocket League', category: 'sports', platforms: ['PS5'], description: 'Car football with rocket-powered cars.' },
  { id: 'fc25', title: 'EA Sports FC 25', category: 'sports', platforms: ['PS5'], description: 'Club football with current squads and career modes.' },
  { id: 'wwe2k25', title: 'WWE 2K25', category: 'sports', platforms: ['PS5'], description: 'Pro wrestling with the current WWE roster.' },
  { id: 'a-way-out', title: 'A Way Out', category: 'rpg-aaa', platforms: ['PS4'], description: 'Two-player prison escape story.' },
  { id: 'life-is-strange', title: 'Life is Strange', category: 'rpg-aaa', platforms: ['PS5'], description: 'Story adventure about rewinding time.' },
  { id: 'jedi-fallen-order', title: 'Star Wars Jedi: Fallen Order', category: 'rpg-aaa', platforms: ['PS5'], description: 'Lightsaber action as a Jedi in hiding.' },
  { id: 'tomb-raider', title: 'Rise of the Tomb Raider', category: 'rpg-aaa', platforms: ['PS5'], description: 'Lara Croft adventure in the mountains of Siberia.' },
  { id: 'arkham-knight', title: 'Batman: Arkham Knight', category: 'rpg-aaa', platforms: ['PS4'], description: 'Open-world Batman story in Gotham.' },
  { id: 'arkham-asylum', title: 'Batman: Arkham Asylum', category: 'rpg-aaa', platforms: ['PS5'], description: 'Batman inside the asylum on Arkham Island.' },
  { id: 'arkham-city', title: 'Batman: Arkham City', category: 'rpg-aaa', platforms: ['PS5'], description: 'Open-world Batman story inside Arkham City.' },
  { id: 're4', title: 'Resident Evil 4', category: 'rpg-aaa', platforms: ['PS5'], description: 'Survival horror with Leon in a Spanish village.' },
  { id: 'gta5', title: 'GTA V', category: 'rpg-aaa', platforms: ['PS5'], description: 'Open-world crime story in Los Santos.' },
  { id: 'undefeated', title: 'Undefeated', category: 'rpg-aaa', platforms: ['PS5'], description: 'Superhero action in an open city.' },
  { id: 'fortnite', title: 'Fortnite', category: 'battle-royale', platforms: ['PS5'], description: 'Battle royale and creative modes.' },
  { id: 'pubg', title: 'PUBG: Battlegrounds', category: 'battle-royale', platforms: ['PS5'], description: '100-player battle royale.' },
  { id: 'fall-guys', title: 'Fall Guys', category: 'party', platforms: ['PS5'], description: 'Obstacle course battle royale for 60 players.' },
  { id: 'stumble-guys', title: 'Stumble Guys', category: 'party', platforms: ['PS5'], description: 'Knockout obstacle races with up to 32 players.' },
  { id: 'astro', title: "Astro's Playroom", category: 'party', platforms: ['PS5'], description: '3D platformer that comes with the PS5.' },
  { id: 'epic-roller-coasters', title: 'Epic Roller Coasters', category: 'party', platforms: ['PS5'], description: 'Roller coaster rides in VR.' },
];

const defaultGames: Game[] = gameSeeds.map(({ trending, newDrop, ...game }) => ({
  ...game,
  cover: '',
  isTrending: Boolean(trending),
  isNewDrop: Boolean(newDrop),
}));

const defaultFoodItems: FoodItem[] = [
  {
    id: 'food-rb',
    name: 'Red Bull 250ml',
    category: 'drinks',
    price: 140,
    isPopular: true,
    isSoldOut: false,
    description: 'Chilled energy drink served cold to your station.',
    tag: 'ENERGY DRINK',
  },
  {
    id: 'food-monster',
    name: 'Monster Mango 350ml',
    category: 'drinks',
    price: 160,
    isPopular: true,
    isSoldOut: false,
    description: 'Sweet tropical mango energy drink in a big chilled can.',
    tag: 'POPULAR',
  },
  {
    id: 'food-nitro',
    name: 'Cold Brew Coffee',
    category: 'drinks',
    price: 130,
    isPopular: false,
    isSoldOut: false,
    description: 'Black chilled coffee for a clean boost with no sugar.',
    tag: 'COLD COFFEE',
  },
  {
    id: 'food-nachos',
    name: 'Loaded Cheese Nachos',
    category: 'bites',
    price: 199,
    isPopular: true,
    isSoldOut: false,
    description: 'Warm tortilla chips with warm cheese sauce and jalapeños.',
    tag: 'HOT SNACK',
  },
  {
    id: 'food-burger',
    name: 'PlayAftr Smash Burger',
    category: 'burgers',
    price: 269,
    isPopular: true,
    isSoldOut: false,
    description: 'Fresh grilled patty with cheddar cheese, onions, and house sauce.',
    tag: 'BESTSELLER',
  },
  {
    id: 'food-fries',
    name: 'Crispy Fries with Dip',
    category: 'bites',
    price: 179,
    isPopular: false,
    isSoldOut: false,
    description: 'Hot golden fries served with garlic mayo dip.',
    tag: 'FRIES',
  },
  {
    id: 'food-tenders',
    name: 'Crispy Chicken Tenders',
    category: 'bites',
    price: 239,
    isPopular: true,
    isSoldOut: false,
    description: '5 pieces of boneless fried chicken with sweet chili sauce.',
    tag: 'CHICKEN',
  },
  {
    id: 'food-shake',
    name: 'Chocolate Nutella Shake',
    category: 'drinks',
    price: 189,
    isPopular: true,
    isSoldOut: false,
    description: 'Thick cold chocolate shake blended with real Nutella.',
    tag: 'THICKSHAKE',
  },
];

const defaultTournaments: Tournament[] = [
  {
    id: 'tourney-val-01',
    title: 'VALORANT 5v5 WEEKEND CUP',
    game: 'VALORANT (PC)',
    date: 'SATURDAY, DEC 05, 2026',
    time: '2:00 PM',
    prizePool: '₹75,000 CASH',
    entryFee: '₹1,500 per team',
    format: '16 Teams, Double Elimination',
    maxSlots: 16,
    registeredSlots: 14,
    badge: 'LAN TOURNAMENT',
    status: 'upcoming',
  },
  {
    id: 'tourney-tekken-02',
    title: 'TEKKEN 8 LOCAL 1v1',
    game: 'TEKKEN 8 (PS5)',
    date: 'SUNDAY, DEC 06, 2026',
    time: '5:00 PM',
    prizePool: '₹25,000 CASH',
    entryFee: '₹400 per player',
    format: '32 Players, Best of 5',
    maxSlots: 32,
    registeredSlots: 28,
    badge: 'FIGHTING NIGHT',
    status: 'upcoming',
  },
  {
    id: 'tourney-sim-03',
    title: 'GT3 RACING TIME TRIAL',
    game: 'ASSETTO CORSA (SIM)',
    date: 'FRIDAY, DEC 11, 2026',
    time: '7:00 PM',
    prizePool: '₹35,000 CASH',
    entryFee: '₹600 per driver',
    format: '12 Drivers, Fastest Lap Battle',
    maxSlots: 12,
    registeredSlots: 9,
    badge: 'SIM RACING',
    status: 'upcoming',
  },
];

const defaultBookings: Booking[] = [
  {
    id: 'AFTR-7910',
    gamerName: 'Vikram Rajput',
    gamerTag: 'SHADOW_NINJA',
    phone: '+91 98765 43210',
    email: 'vikram@playaftr.gg',
    stationId: 'station-god-02',
    stationName: 'PC 02: RTX 4090 (OLED)',
    stationCategory: 'god-pc',
    date: '2026-11-23',
    timeSlot: '12:30 PM - 02:30 PM',
    durationHours: 2,
    foodItems: [
      { id: 'food-rb', name: 'Red Bull 250ml', price: 140, quantity: 2 },
      { id: 'food-nachos', name: 'Loaded Cheese Nachos', price: 199, quantity: 1 },
    ],
    subtotal: 360 + 280 + 199,
    discount: 50,
    totalAmount: 789,
    status: 'active',
    passPin: '4921',
    createdAt: '2026-11-23T11:00:00Z',
    specialRequests: 'Mouse set to 800 DPI please',
  },
  {
    id: 'AFTR-6421',
    gamerName: 'Rohit Sen',
    gamerTag: 'HYPER_DRIVE',
    phone: '+91 98111 22334',
    email: 'rohit@playaftr.gg',
    stationId: 'station-sim-05',
    stationName: 'SIM 05: RACING COCKPIT',
    stationCategory: 'sim-racing',
    date: '2026-11-23',
    timeSlot: '04:00 PM - 07:00 PM',
    durationHours: 3,
    foodItems: [
      { id: 'food-monster', name: 'Monster Mango 350ml', price: 160, quantity: 1 },
    ],
    subtotal: 780 + 160,
    discount: 0,
    totalAmount: 940,
    status: 'confirmed',
    passPin: '8219',
    createdAt: '2026-11-23T09:30:00Z',
  },
  {
    id: 'AFTR-5120',
    gamerName: 'Ananya Verma',
    gamerTag: 'VALKYRIE_9',
    phone: '+91 97777 88990',
    email: 'ananya@playaftr.gg',
    stationId: 'station-ps5-04',
    stationName: 'PS5 POD 04: 65-inch OLED',
    stationCategory: 'ps5',
    date: '2026-11-22',
    timeSlot: '06:00 PM - 08:00 PM',
    durationHours: 2,
    foodItems: [
      { id: 'food-burger', name: 'PlayAftr Smash Burger', price: 269, quantity: 2 },
    ],
    subtotal: 280 + 538,
    discount: 80,
    totalAmount: 738,
    status: 'completed',
    passPin: '3104',
    createdAt: '2026-11-22T15:00:00Z',
  },
];

const GamingCafeContext = createContext<GamingContextType | undefined>(undefined);
const DEFAULT_ANNOUNCEMENT = `PLAYAFTR GAMING CAFE : RTX 4090 PCS, PS5 PODS, RACING SIMS : OPEN ${OPENING_HOURS.toUpperCase()} : BOOK ONLINE OR WALK IN`;

export function GamingCafeProvider({ children }: { children: React.ReactNode }) {
  const [stations, setStations] = useState<GamingStation[]>(defaultStations);
  const [games, setGames] = useState<Game[]>(defaultGames);
  const [foodMenu, setFoodMenu] = useState<FoodItem[]>(defaultFoodItems);
  const [bookings, setBookings] = useState<Booking[]>(defaultBookings);
  const [tournaments, setTournaments] = useState<Tournament[]>(defaultTournaments);
  const [announcementText, setAnnouncementTextState] = useState(DEFAULT_ANNOUNCEMENT);

  const syncCafeData = (action: string, payload: unknown) => {
    fetch('/api/cafe-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    }).catch((err) => console.error('Failed to sync cafe data:', err));
  };

  const setAnnouncementText = (text: string) => {
    setAnnouncementTextState(text);
    syncCafeData('setSetting', { key: 'announcementText', value: text });
  };

  const [selectedStationForBooking, setSelectedStationForBooking] = useState<GamingStation | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [lastCreatedBooking, setLastCreatedBooking] = useState<Booking | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/cafe-data');
        if (!res.ok) return;
        let data = await res.json();

        if (!data.stations?.length && !data.games?.length && !data.foodMenu?.length && !data.tournaments?.length && !Object.keys(data.settings ?? {}).length) {
          const seedRes = await fetch('/api/cafe-data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'seed',
              payload: {
                stations: defaultStations,
                games: defaultGames,
                foodMenu: defaultFoodItems,
                tournaments: defaultTournaments,
                announcementText: DEFAULT_ANNOUNCEMENT,
              },
            }),
          });
          if (seedRes.ok) {
            data = await seedRes.json();
          }
        }

        if (cancelled) return;
        if (Array.isArray(data.stations)) setStations(data.stations);
        if (Array.isArray(data.games)) setGames(data.games);
        if (Array.isArray(data.foodMenu)) setFoodMenu(data.foodMenu);
        if (Array.isArray(data.tournaments)) setTournaments(data.tournaments);
        if (typeof data.settings?.announcementText === 'string') {
          setAnnouncementTextState(data.settings.announcementText);
        }
      } catch (err) {
        console.error('Failed to load cafe data from Postgres:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  const activeRigs = stations.filter((s) => s.status === 'occupied').length;
  const occupancyPercent = Math.round((activeRigs / Math.max(stations.length, 1)) * 100);

  const stats: CafeStats = {
    totalRevenue,
    totalBookings: bookings.length,
    activeRigs,
    occupancyPercent,
  };

  const addStation = (stationData: Omit<GamingStation, 'id'>) => {
    const newStation: GamingStation = {
      ...stationData,
      id: `station-${Date.now()}`,
    };
    setStations((prev) => [newStation, ...prev]);
    syncCafeData('upsertStation', newStation);
  };

  const updateStation = (id: string, updates: Partial<GamingStation>) => {
    setStations((prev) =>
      prev.map((station) => {
        if (station.id !== id) return station;
        const updated = { ...station, ...updates };
        syncCafeData('upsertStation', updated);
        return updated;
      })
    );
  };

  const deleteStation = (id: string) => {
    setStations((prev) => prev.filter((station) => station.id !== id));
    syncCafeData('deleteStation', { id });
  };

  const addGame = (gameData: Omit<Game, 'id'>) => {
    const newGame: Game = {
      ...gameData,
      id: `game-${Date.now()}`,
    };
    setGames((prev) => [newGame, ...prev]);
    syncCafeData('upsertGame', newGame);
  };

  const updateGame = (id: string, updates: Partial<Game>) => {
    setGames((prev) =>
      prev.map((game) => {
        if (game.id !== id) return game;
        const updated = { ...game, ...updates };
        syncCafeData('upsertGame', updated);
        return updated;
      })
    );
  };

  const deleteGame = (id: string) => {
    setGames((prev) => prev.filter((game) => game.id !== id));
    syncCafeData('deleteGame', { id });
  };

  const addFoodItem = (itemData: Omit<FoodItem, 'id'>) => {
    const newItem: FoodItem = {
      ...itemData,
      id: `food-${Date.now()}`,
    };
    setFoodMenu((prev) => [newItem, ...prev]);
    syncCafeData('upsertFoodItem', newItem);
  };

  const updateFoodItem = (id: string, updates: Partial<FoodItem>) => {
    setFoodMenu((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...updates };
        syncCafeData('upsertFoodItem', updated);
        return updated;
      })
    );
  };

  const deleteFoodItem = (id: string) => {
    setFoodMenu((prev) => prev.filter((item) => item.id !== id));
    syncCafeData('deleteFoodItem', { id });
  };

  const createBooking: GamingContextType['createBooking'] = async (bookingData) => {
    const targetStation = stations.find((s) => s.id === bookingData.stationId);
    if (!targetStation) throw new Error('Choose an available station.');

    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reserve: true,
        gamerName: bookingData.gamerName,
        phone: bookingData.phone,
        stationId: targetStation.id,
        date: bookingData.date,
        timeSlot: bookingData.timeSlot,
        durationHours: bookingData.durationHours,
        playerCount: bookingData.playerCount ?? 1,
        foodItems: bookingData.foodItems,
        discountCode: bookingData.discountCode,
        specialRequests: bookingData.specialRequests,
      }),
    });
    const data = await response.json() as { booking?: Reservation; error?: string };
    if (!response.ok || !data.booking || data.booking.status !== 'confirmed') {
      throw new Error(data.error || 'Couldn’t book this slot. Please try again.');
    }

    const reservation = data.booking;
    const stationCost = targetStation.hourlyRate * bookingData.durationHours;
    const foodCost = bookingData.foodItems.reduce((acc, f) => acc + f.price * f.quantity, 0);
    const { subtotal, discount, totalAmount } = calculateBookingAmounts(stationCost, foodCost, bookingData.discountCode);
    const newBooking: Booking = {
      id: reservation.id,
      gamerName: reservation.gamerName ?? bookingData.gamerName,
      phone: reservation.phone,
      email: bookingData.email,
      stationId: reservation.stationId,
      stationName: reservation.stationName,
      stationCategory: targetStation.category,
      date: reservation.date,
      timeSlot: reservation.timeSlot,
      durationHours: reservation.durationHours,
      foodItems: reservation.foodItems ?? bookingData.foodItems,
      subtotal,
      discount: reservation.discountAmount ?? discount,
      totalAmount,
      status: 'confirmed',
      passPin: reservation.passPin ?? '',
      createdAt: reservation.createdAt,
      specialRequests: bookingData.specialRequests,
    };

    setBookings((prev) => [newBooking, ...prev]);

    setLastCreatedBooking(newBooking);
    setIsTicketModalOpen(true);
    return newBooking;
  };

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
  };

  const cancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
    );
  };

  const resetToDefaultData = () => {
    setStations(defaultStations);
    setGames(defaultGames);
    setFoodMenu(defaultFoodItems);
    setBookings(defaultBookings);
    setAnnouncementText(DEFAULT_ANNOUNCEMENT);
    try {
      localStorage.clear();
    } catch {}
  };

  return (
    <GamingCafeContext.Provider
      value={{
        stations,
        games,
        foodMenu,
        bookings,
        tournaments,
        stats,
        announcementText,
        setAnnouncementText,
        addStation,
        updateStation,
        deleteStation,
        addGame,
        updateGame,
        deleteGame,
        addFoodItem,
        updateFoodItem,
        deleteFoodItem,
        createBooking,
        updateBookingStatus,
        cancelBooking,
        selectedStationForBooking,
        setSelectedStationForBooking,
        isBookingModalOpen,
        setIsBookingModalOpen,
        lastCreatedBooking,
        setLastCreatedBooking,
        isTicketModalOpen,
        setIsTicketModalOpen,
        resetToDefaultData,
      }}
    >
      {children}
    </GamingCafeContext.Provider>
  );
}

export function useGamingCafe() {
  const context = useContext(GamingCafeContext);
  if (!context) {
    throw new Error('useGamingCafe must be used within a GamingCafeProvider');
  }
  return context;
}
