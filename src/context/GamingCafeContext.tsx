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
    features: ['Two controllers included', '500+ games library', 'Sofa seating', 'Big screen gaming'],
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
    description: '5v5 tactical shooter. All agents unlocked, low ping Indian servers.',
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
    description: 'Competitive bomb defusal. Fast tick rate and practice servers ready.',
  },
  {
    id: 'game-wukong',
    title: 'BLACK MYTH: WUKONG',
    category: 'rpg-aaa',
    platforms: ['PC', 'PS5'],
    cover: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '120 FPS 4K',
    isTrending: true,
    isNewDrop: true,
    description: 'Action story game with high graphics running smooth on RTX 4090.',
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
    description: 'Latest football game. Play 1v1 or 2v2 with friends on the couch.',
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
    description: 'Real GT racing sim configured for the Fanatec wheel and pedals.',
  },
  {
    id: 'game-tekken8',
    title: 'TEKKEN 8',
    category: 'fighting',
    platforms: ['PS5', 'PC'],
    cover: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    rating: '9.7',
    fpsTarget: '60 FPS Solid',
    isTrending: true,
    isNewDrop: false,
    description: 'Fast fighting game. Play on controllers or arcade stick.',
  },
  {
    id: 'game-cyberpunk',
    title: 'CYBERPUNK 2077',
    category: 'rpg-aaa',
    platforms: ['PC'],
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '100+ FPS Ultra',
    isTrending: false,
    isNewDrop: false,
    description: 'Open world city game with full ray tracing and high detail.',
  },
  {
    id: 'game-forza',
    title: 'FORZA HORIZON 5',
    category: 'racing',
    platforms: ['SIM', 'PC'],
    cover: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80',
    rating: '9.5',
    fpsTarget: '144 FPS 4K',
    isTrending: false,
    isNewDrop: false,
    description: 'Fun open world racing with over 700 cars on wheel or controller.',
  },
  {
    id: 'game-apex',
    title: 'APEX LEGENDS',
    category: 'battle-royale',
    platforms: ['PC', 'PS5'],
    cover: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?auto=format&fit=crop&w=600&q=80',
    rating: '9.4',
    fpsTarget: '240 FPS Locked',
    isTrending: true,
    isNewDrop: false,
    description: 'Fast squad battle royale with clean high frame rates.',
  },
  {
    id: 'game-marvel',
    title: 'MARVEL RIVALS',
    category: 'fps',
    platforms: ['PC', 'PS5'],
    cover: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=600&q=80',
    rating: '9.6',
    fpsTarget: '240 FPS',
    isTrending: true,
    isNewDrop: true,
    description: '6v6 team superhero shooter with destructive maps.',
  },
  {
    id: 'game-beatsaber',
    title: 'BEAT SABER VR',
    category: 'rpg-aaa',
    platforms: ['VR'],
    cover: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80',
    rating: '9.9',
    fpsTarget: '120Hz VR',
    isTrending: true,
    isNewDrop: false,
    description: 'Slash music blocks in virtual reality with 100+ songs.',
  },
  {
    id: 'game-gta',
    title: 'GTA V (ONLINE & RP)',
    category: 'rpg-aaa',
    platforms: ['PC'],
    cover: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=600&q=80',
    rating: '9.3',
    fpsTarget: '180 FPS',
    isTrending: false,
    isNewDrop: false,
    description: 'Play GTA Online heists or join custom FiveM roleplay servers.',
  },
];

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

export function GamingCafeProvider({ children }: { children: React.ReactNode }) {
  const [stations, setStations] = useState<GamingStation[]>(defaultStations);
  const [games, setGames] = useState<Game[]>(defaultGames);
  const [foodMenu, setFoodMenu] = useState<FoodItem[]>(defaultFoodItems);
  const [bookings, setBookings] = useState<Booking[]>(defaultBookings);
  const [tournaments] = useState<Tournament[]>(defaultTournaments);
  const [announcementText, setAnnouncementText] = useState<string>(
    'PLAYAFTR GAMING CAFE : RTX 4090 PCS, PS5 PODS, RACING SIMS : OPEN 24/7 : BOOK ONLINE OR WALK IN'
  );

  const [selectedStationForBooking, setSelectedStationForBooking] = useState<GamingStation | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [lastCreatedBooking, setLastCreatedBooking] = useState<Booking | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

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
    } catch {}
  }, []);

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
      discount = Math.round(subtotal * 0.2);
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

    updateStation(targetStation.id, {
      status: 'occupied',
      currentGamer: bookingData.gamerTag.toUpperCase(),
      activeUntil: bookingData.timeSlot.split('-')[1]?.trim() || '2 hours',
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
      'PLAYAFTR GAMING CAFE : RTX 4090 PCS, PS5 PODS, RACING SIMS : OPEN 24/7 : BOOK ONLINE OR WALK IN'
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
