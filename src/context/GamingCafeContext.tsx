'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { GamingStation, Game, FoodItem, Booking, Tournament, CafeStats, BookingAddon } from '@/types';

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
    gamerTag: string;
    phone: string;
    email: string;
    stationId: string;
    date: string;
    timeSlot: string;
    durationHours: number;
    foodItems: BookingAddon[];
    discountCode?: string;
    specialRequests?: string;
  }) => Booking;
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
    name: 'TITAN-01: RTX 4090 MONSTER',
    category: 'god-pc',
    hourlyRate: 180,
    specs: {
      gpu: 'NVIDIA GeForce RTX 4090 24GB Liquid',
      cpu: 'Intel Core i9-14900KS (6.2 GHz)',
      ram: '64GB G.Skill Trident Z5 DDR5-7200',
      display: 'BenQ ZOWIE XL2566K 360Hz 0.5ms DyAc 2',
      peripherals: 'Wooting 60HE + Razer DeathAdder V3 Pro 8K',
      seat: 'Secretlab TITAN Evo 2024 Series',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=80',
    features: ['360 FPS Esports Locked', 'Custom Waterloop', 'Ultra-Low 2ms Ping', 'Stream-Ready Dual PC Cam'],
  },
  {
    id: 'station-god-02',
    name: 'TITAN-02: RTX 4090 OMEN',
    category: 'god-pc',
    hourlyRate: 180,
    specs: {
      gpu: 'NVIDIA GeForce RTX 4090 24GB',
      cpu: 'AMD Ryzen 9 7950X3D (3D V-Cache)',
      ram: '64GB Corsair Dominator Titanium DDR5',
      display: 'ASUS ROG Swift OLED PG27AQDM 240Hz 0.03ms',
      peripherals: 'Logitech G PRO X TKL + Superlight 2 DEX',
      seat: 'Herman Miller x Logitech G Embody',
    },
    status: 'occupied',
    currentGamer: 'CYBER_WOLF',
    activeUntil: '14:30',
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80',
    features: ['OLED True 0.03ms Black', 'Lossless Discord Voice', 'Tournament Audio Mixer', 'Noise Cancelling Headset'],
  },
  {
    id: 'station-pro-03',
    name: 'PRO-03: APEX PREDATOR',
    category: 'pro-pc',
    hourlyRate: 120,
    specs: {
      gpu: 'NVIDIA GeForce RTX 4070 Ti SUPER 16GB',
      cpu: 'AMD Ryzen 7 7800X3D Gaming King',
      ram: '32GB Kingston Fury Beast DDR5-6000',
      display: 'Alienware 27" 280Hz Fast IPS 1ms',
      peripherals: 'SteelSeries Apex Pro Rapid Trigger + Prime WL',
      seat: 'Noblechairs HERO Black Edition',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1000&q=80',
    features: ['280Hz High Frame Rate', 'Esports Tuned Config', 'Discord Pre-Authenticated', 'Dual 1000Mbps Fiber'],
  },
  {
    id: 'station-ps5-04',
    name: 'POD-04: PS5 PRO 4K ARENA',
    category: 'ps5',
    hourlyRate: 140,
    specs: {
      gpu: 'Sony PS5 Pro 2TB Custom RDNA 3',
      cpu: 'Custom AMD Zen 2 Octa-Core',
      ram: '16GB GDDR6 + 2GB DDR5',
      display: '65" LG G3 OLED evo 4K 120Hz Dolby Vision',
      peripherals: '2x DualSense Edge Controllers + Charging Dock',
      seat: 'Custom Ultra-Plush Lazyboy Gaming Couch',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1000&q=80',
    features: ['Co-Op Couch Battles', 'PS Plus Deluxe 500+ Games', 'JBL Cinema 9.1 Dolby Atmos', 'Snack Tray Mounts'],
  },
  {
    id: 'station-sim-05',
    name: 'SIM-05: FANATEC GT3 COCKPIT',
    category: 'sim-racing',
    hourlyRate: 260,
    specs: {
      gpu: 'NVIDIA RTX 4090 Extreme Dedicated Sim PC',
      cpu: 'Intel Core i9-14900KF',
      ram: '64GB DDR5',
      display: 'Triple 32" Samsung Odyssey G7 240Hz 1000R',
      peripherals: 'Fanatec Podium DD2 25Nm + ClubSport V3 Load Cell',
      seat: 'Sim-Lab P1X Pro Rig with Sparco Circuit Seat',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=1000&q=80',
    features: ['Force Feedback 25Nm', 'H-Pattern + Sequential Shifter', 'Sim-Hub Telemetry Dash', 'Tactile ButtKicker Transducers'],
  },
  {
    id: 'station-vr-06',
    name: 'VR-06: CYBER MATRIX BOOTH',
    category: 'vr',
    hourlyRate: 200,
    specs: {
      gpu: 'NVIDIA RTX 4080 Super 16GB',
      cpu: 'AMD Ryzen 7 7800X3D',
      ram: '32GB DDR5',
      display: 'Meta Quest 3 512GB 120Hz 4K+ Infinite Display',
      peripherals: 'Active Haptic Vests + Pro Touch Controllers',
      seat: '5m x 5m Padded Arena with Suspension Ceiling Cables',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?auto=format&fit=crop&w=1000&q=80',
    features: ['Full Room-Scale Movement', 'Zero-Latency Wireless Stream', 'Beat Saber & HL: Alyx Ready', 'Sanitized Face Cushions'],
  },
  {
    id: 'station-vip-07',
    name: 'VIP-07: THE WAR ROOM (5-MAN SUITE)',
    category: 'vip-lounge',
    hourlyRate: 650,
    specs: {
      gpu: '5x RTX 4080 Super Custom Watercooled Rigs',
      cpu: '5x Intel Core i7-14700K',
      ram: '5x 32GB DDR5',
      display: '5x 280Hz 2K Gaming Displays + 75" Strategy Coach TV',
      peripherals: 'Complete HyperX & SteelSeries Tourney Gear',
      seat: '5x Secretlab TITAN Chairs + Private Lounge Section',
    },
    status: 'available',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1000&q=80',
    features: ['Soundproof Scrim Room', 'Private Mini-Bar & Fridge', 'Coach Replay Tactical Board', 'Dedicated 1Gbps Private VLAN'],
  },
];

const defaultGames: Game[] = [
  {
    id: 'game-val',
    title: 'VALORANT',
    category: 'fps',
    platforms: ['PC'],
    cover: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '500+ FPS',
    isTrending: true,
    isNewDrop: false,
    description: 'Riot Games 5v5 tactical shooter. All tournament agent unlocks available, 2ms local Indian server ping.',
  },
  {
    id: 'game-cs2',
    title: 'COUNTER-STRIKE 2',
    category: 'fps',
    platforms: ['PC'],
    cover: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80',
    rating: '9.8',
    fpsTarget: '400+ FPS',
    isTrending: true,
    isNewDrop: false,
    description: 'Valve Source 2 masterpiece. Sub-tick precision, Faceit AC pre-configured, community retake servers.',
  },
  {
    id: 'game-wukong',
    title: 'BLACK MYTH: WUKONG',
    category: 'rpg-aaa',
    platforms: ['PC', 'PS5'],
    cover: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '120 FPS DLSS 3.5',
    isTrending: true,
    isNewDrop: true,
    description: 'Unreal Engine 5 epic mythological action RPG with full ray tracing on RTX 4090.',
  },
  {
    id: 'game-fc25',
    title: 'EA SPORTS FC 25',
    category: 'sports',
    platforms: ['PS5', 'PC'],
    cover: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80',
    rating: '9.4',
    fpsTarget: '120 FPS 4K',
    isTrending: true,
    isNewDrop: true,
    description: 'Next-gen HyperMotionV football. Instant 1v1 and 2v2 multiplayer tournament setups.',
  },
  {
    id: 'game-acc',
    title: 'ASSETTO CORSA COMPETIZIONE',
    category: 'racing',
    platforms: ['SIM', 'PC'],
    cover: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80',
    rating: '9.7',
    fpsTarget: '165 FPS Triple Screen',
    isTrending: true,
    isNewDrop: false,
    description: 'Official GT World Challenge sim. Tuned for Fanatec Direct Drive with 100% force feedback accuracy.',
  },
  {
    id: 'game-tekken8',
    title: 'TEKKEN 8',
    category: 'fighting',
    platforms: ['PS5', 'PC'],
    cover: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    rating: '9.7',
    fpsTarget: '60 FPS Locked 0ms Lag',
    isTrending: true,
    isNewDrop: false,
    description: 'Aggressive heat-gauge fighting mechanics. Arcade stick and DualSense controller options.',
  },
  {
    id: 'game-cyberpunk',
    title: 'CYBERPUNK 2077: PHANTOM LIBERTY',
    category: 'rpg-aaa',
    platforms: ['PC'],
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '110 FPS Overdrive RT',
    isTrending: false,
    isNewDrop: false,
    description: 'Full Path Tracing on RTX 4090. Complete Dogtown story expansion and 4K HDR enabled.',
  },
  {
    id: 'game-forza',
    title: 'FORZA HORIZON 5',
    category: 'racing',
    platforms: ['SIM', 'PC'],
    cover: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80',
    rating: '9.5',
    fpsTarget: '144 FPS 4K Ultra',
    isTrending: false,
    isNewDrop: false,
    description: 'Explore dynamic open-world Mexico with over 700 tuned supercars and drift tracks.',
  },
  {
    id: 'game-apex',
    title: 'APEX LEGENDS',
    category: 'battle-royale',
    platforms: ['PC', 'PS5'],
    cover: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?auto=format&fit=crop&w=600&q=80',
    rating: '9.4',
    fpsTarget: '300 FPS Locked',
    isTrending: true,
    isNewDrop: false,
    description: 'Fast-paced hero shooter Battle Royale. High tick-rate competitive scrims.',
  },
  {
    id: 'game-marvel',
    title: 'MARVEL RIVALS',
    category: 'fps',
    platforms: ['PC', 'PS5'],
    cover: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=600&q=80',
    rating: '9.6',
    fpsTarget: '240 FPS Ultra',
    isTrending: true,
    isNewDrop: true,
    description: 'Super-powered 6v6 team PvP brawler with destructible environments and dynamic team-up skills.',
  },
  {
    id: 'game-beatsaber',
    title: 'BEAT SABER VR',
    category: 'rpg-aaa',
    platforms: ['VR'],
    cover: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '120Hz Native VR',
    isTrending: true,
    isNewDrop: false,
    description: 'Rhythm and reflex slasher with over 100+ EDM, Rock, and Hip-Hop custom track packs.',
  },
  {
    id: 'game-gta',
    title: 'GTA V: NOPIXEL RP & ONLINE',
    category: 'rpg-aaa',
    platforms: ['PC'],
    cover: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=600&q=80',
    rating: '9.3',
    fpsTarget: '180 FPS NaturalVision',
    isTrending: false,
    isNewDrop: false,
    description: 'Custom FiveM Indian RP server setups and GTA Online heists with high-end graphic overhaul.',
  },
];

const defaultFoodItems: FoodItem[] = [
  {
    id: 'food-rb',
    name: 'Red Bull Energy 250ml',
    category: 'drinks',
    price: 140,
    isPopular: true,
    isSoldOut: false,
    description: 'Chilled taurine & caffeine boost for marathon gaming sessions.',
    tag: 'CAFFEINE BOOST',
  },
  {
    id: 'food-monster',
    name: 'Monster Mango Loco 350ml',
    category: 'drinks',
    price: 160,
    isPopular: true,
    isSoldOut: false,
    description: 'Juiced energy blend with exotic mango and citrus punch.',
    tag: 'GAMER FAVORITE',
  },
  {
    id: 'food-nitro',
    name: 'Nitro Cold Brew Black',
    category: 'drinks',
    price: 130,
    isPopular: false,
    isSoldOut: false,
    description: 'Slow-steeped Arabica infused with nitrogen for velvety crema.',
    tag: '100% ARABICA',
  },
  {
    id: 'food-nachos',
    name: 'Loaded Cyber Nachos',
    category: 'bites',
    price: 199,
    isPopular: true,
    isSoldOut: false,
    description: 'Warm tortilla crisps, molten cheese lava, jalapeños, and fresh salsa.',
    tag: 'HOT & CRUNCHY',
  },
  {
    id: 'food-burger',
    name: 'PlayAftr Beast Smash Burger',
    category: 'burgers',
    price: 269,
    isPopular: true,
    isSoldOut: false,
    description: 'Double smashed patty, melted sharp cheddar, caramelized onions, secret acid sauce.',
    tag: 'CHEF SPECIAL',
  },
  {
    id: 'food-fries',
    name: 'Truffle & Parmesan Crispy Fries',
    category: 'bites',
    price: 179,
    isPopular: false,
    isSoldOut: false,
    description: 'Golden skin-on shoestring fries tossed in white truffle oil and aged parmesan.',
    tag: 'SNACK TIER',
  },
  {
    id: 'food-tenders',
    name: 'Peri-Peri Fried Chicken Tenders',
    category: 'bites',
    price: 239,
    isPopular: true,
    isSoldOut: false,
    description: '5 pieces crispy buttermilk dredged tenders served with smokey chipotle dip.',
    tag: 'HIGH PROTEIN',
  },
  {
    id: 'food-shake',
    name: 'Nutella Blast Thickshake',
    category: 'drinks',
    price: 189,
    isPopular: true,
    isSoldOut: false,
    description: 'Creamy artisanal vanilla gelato whipped with generous Nutella swirls.',
    tag: 'SWEET RECHARGE',
  },
];

const defaultTournaments: Tournament[] = [
  {
    id: 'tourney-val-01',
    title: 'PLAYAFTR VALORANT INVITATIONAL 5v5',
    game: 'VALORANT (PC)',
    date: 'SAT, DEC 05, 2026',
    time: '14:00 IST',
    prizePool: '₹75,000 INR',
    entryFee: '₹1,500 / Team',
    format: 'Double Elimination • BO3 Finals',
    maxSlots: 16,
    registeredSlots: 14,
    badge: 'FLAGSHIP LAN',
    status: 'upcoming',
  },
  {
    id: 'tourney-tekken-02',
    title: 'IRON FIST BRAWL: TEKKEN 8 LOCAL',
    game: 'TEKKEN 8 (PS5)',
    date: 'SUN, DEC 06, 2026',
    time: '17:00 IST',
    prizePool: '₹25,000 INR',
    entryFee: '₹400 / Player',
    format: '1v1 Double Elimination • BO5',
    maxSlots: 32,
    registeredSlots: 28,
    badge: 'FIGHTING ARENA',
    status: 'upcoming',
  },
  {
    id: 'tourney-sim-03',
    title: 'SPA-FRANCORCHAMPS 1HR GT3 ENDURANCE',
    game: 'ASSETTO CORSA COMP (SIM RIG)',
    date: 'FRI, DEC 11, 2026',
    time: '19:00 IST',
    prizePool: '₹35,000 INR',
    entryFee: '₹600 / Driver',
    format: 'Fixed Setup GT3 • Dynamic Weather',
    maxSlots: 12,
    registeredSlots: 9,
    badge: 'SIM RACING LEAGUE',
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
    stationName: 'TITAN-02: RTX 4090 OMEN',
    stationCategory: 'god-pc',
    date: '2026-11-23',
    timeSlot: '12:30 - 14:30',
    durationHours: 2,
    foodItems: [
      { id: 'food-rb', name: 'Red Bull Energy 250ml', price: 140, quantity: 2 },
      { id: 'food-nachos', name: 'Loaded Cyber Nachos', price: 199, quantity: 1 },
    ],
    subtotal: 360 + 280 + 199,
    discount: 50,
    totalAmount: 789,
    status: 'active',
    passPin: '4921',
    createdAt: '2026-11-23T11:00:00Z',
    specialRequests: 'Prefer low DPI 800 profile on mouse',
  },
  {
    id: 'AFTR-6421',
    gamerName: 'Rohit Sen',
    gamerTag: 'HYPER_DRIVE',
    phone: '+91 98111 22334',
    email: 'rohit@playaftr.gg',
    stationId: 'station-sim-05',
    stationName: 'SIM-05: FANATEC GT3 COCKPIT',
    stationCategory: 'sim-racing',
    date: '2026-11-23',
    timeSlot: '16:00 - 19:00',
    durationHours: 3,
    foodItems: [
      { id: 'food-monster', name: 'Monster Mango Loco 350ml', price: 160, quantity: 1 },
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
    stationName: 'POD-04: PS5 PRO 4K ARENA',
    stationCategory: 'ps5',
    date: '2026-11-22',
    timeSlot: '18:00 - 20:00',
    durationHours: 2,
    foodItems: [
      { id: 'food-burger', name: 'PlayAftr Beast Smash Burger', price: 269, quantity: 2 },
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

export function GamingCafeProvider({ children }: { children: React.ReactNode }) {
  const [stations, setStations] = useState<GamingStation[]>(defaultStations);
  const [games, setGames] = useState<Game[]>(defaultGames);
  const [foodMenu, setFoodMenu] = useState<FoodItem[]>(defaultFoodItems);
  const [bookings, setBookings] = useState<Booking[]>(defaultBookings);
  const [tournaments] = useState<Tournament[]>(defaultTournaments);
  const [announcementText, setAnnouncementText] = useState<string>(
    '⚡ WELCOME TO PLAYAFTR GAMING CAFE — 1000MBPS DUAL-FIBER LEASED LINES // RTX 4090 GOD-RIGS // FANATEC DD2 SIM RACING // OPEN 24/7 // BOOK YOUR SLOTS ONLINE!'
  );

  const [selectedStationForBooking, setSelectedStationForBooking] = useState<GamingStation | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [lastCreatedBooking, setLastCreatedBooking] = useState<Booking | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  // Load from LocalStorage on mount
  useEffect(() => {
    try {
      const savedStations = localStorage.getItem('playaftr_stations');
      if (savedStations) setStations(JSON.parse(savedStations));

      const savedGames = localStorage.getItem('playaftr_games');
      if (savedGames) setGames(JSON.parse(savedGames));

      const savedMenu = localStorage.getItem('playaftr_menu');
      if (savedMenu) setFoodMenu(JSON.parse(savedMenu));

      const savedBookings = localStorage.getItem('playaftr_bookings');
      if (savedBookings) setBookings(JSON.parse(savedBookings));

      const savedAnnounce = localStorage.getItem('playaftr_announcement');
      if (savedAnnounce) setAnnouncementText(savedAnnounce);
    } catch {
      // Fallback to default
    }
  }, []);

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('playaftr_stations', JSON.stringify(stations));
    } catch {}
  }, [stations]);

  useEffect(() => {
    try {
      localStorage.setItem('playaftr_games', JSON.stringify(games));
    } catch {}
  }, [games]);

  useEffect(() => {
    try {
      localStorage.setItem('playaftr_menu', JSON.stringify(foodMenu));
    } catch {}
  }, [foodMenu]);

  useEffect(() => {
    try {
      localStorage.setItem('playaftr_bookings', JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem('playaftr_announcement', announcementText);
    } catch {}
  }, [announcementText]);

  // Derived stats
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
  };

  const updateStation = (id: string, updates: Partial<GamingStation>) => {
    setStations((prev) =>
      prev.map((station) => (station.id === id ? { ...station, ...updates } : station))
    );
  };

  const deleteStation = (id: string) => {
    setStations((prev) => prev.filter((station) => station.id !== id));
  };

  const addGame = (gameData: Omit<Game, 'id'>) => {
    const newGame: Game = {
      ...gameData,
      id: `game-${Date.now()}`,
    };
    setGames((prev) => [newGame, ...prev]);
  };

  const updateGame = (id: string, updates: Partial<Game>) => {
    setGames((prev) =>
      prev.map((game) => (game.id === id ? { ...game, ...updates } : game))
    );
  };

  const deleteGame = (id: string) => {
    setGames((prev) => prev.filter((game) => game.id !== id));
  };

  const addFoodItem = (itemData: Omit<FoodItem, 'id'>) => {
    const newItem: FoodItem = {
      ...itemData,
      id: `food-${Date.now()}`,
    };
    setFoodMenu((prev) => [newItem, ...prev]);
  };

  const updateFoodItem = (id: string, updates: Partial<FoodItem>) => {
    setFoodMenu((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteFoodItem = (id: string) => {
    setFoodMenu((prev) => prev.filter((item) => item.id !== id));
  };

  const createBooking = (bookingData: {
    gamerName: string;
    gamerTag: string;
    phone: string;
    email: string;
    stationId: string;
    date: string;
    timeSlot: string;
    durationHours: number;
    foodItems: BookingAddon[];
    discountCode?: string;
    specialRequests?: string;
  }): Booking => {
    const targetStation = stations.find((s) => s.id === bookingData.stationId) || stations[0];
    const stationCost = targetStation.hourlyRate * bookingData.durationHours;
    const foodCost = bookingData.foodItems.reduce((acc, f) => acc + f.price * f.quantity, 0);
    const subtotal = stationCost + foodCost;

    let discount = 0;
    if (bookingData.discountCode && bookingData.discountCode.toUpperCase() === 'FIRSTBLOOD') {
      discount = Math.round(subtotal * 0.2); // 20% off
    } else if (bookingData.discountCode && bookingData.discountCode.toUpperCase() === 'ACID100') {
      discount = 100;
    }

    const totalAmount = Math.max(0, subtotal - discount);
    const generatedPin = Math.floor(1000 + Math.random() * 9000).toString();
    const generatedId = `AFTR-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
      id: generatedId,
      gamerName: bookingData.gamerName,
      gamerTag: bookingData.gamerTag.toUpperCase(),
      phone: bookingData.phone,
      email: bookingData.email,
      stationId: targetStation.id,
      stationName: targetStation.name,
      stationCategory: targetStation.category,
      date: bookingData.date,
      timeSlot: bookingData.timeSlot,
      durationHours: bookingData.durationHours,
      foodItems: bookingData.foodItems,
      subtotal,
      discount,
      totalAmount,
      status: 'confirmed',
      passPin: generatedPin,
      createdAt: new Date().toISOString(),
      specialRequests: bookingData.specialRequests,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Update station status to occupied if booked for right now
    updateStation(targetStation.id, {
      status: 'occupied',
      currentGamer: bookingData.gamerTag.toUpperCase(),
      activeUntil: bookingData.timeSlot.split('-')[1]?.trim() || 'Next 2h',
    });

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
    setAnnouncementText(
      '⚡ WELCOME TO PLAYAFTR GAMING CAFE — 1000MBPS DUAL-FIBER LEASED LINES // RTX 4090 GOD-RIGS // FANATEC DD2 SIM RACING // OPEN 24/7 // BOOK YOUR SLOTS ONLINE!'
    );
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
