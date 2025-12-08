// Types pour l'application Milna Gourmet

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  image: string;
  available: boolean;
  archived?: boolean; // Nouveau champ pour archiver les produits
  promotion?: {
    active: boolean;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    startDate?: string;
    endDate?: string;
  };
}

export interface CremeuxProduct extends Product {
  category: 'cremeux';
  type: 'nature' | 'simple' | 'cereales';
}

export interface LiquideProduct extends Product {
  category: 'liquide';
  flavor: 'vanille' | 'bissap' | 'couscous' | 'coco';
}

export interface CreationSize {
  id: number;
  nom: string;
  prix: number;
  maxFruits: number;
  maxSauces: number;
  cerealesAutorise: boolean;
  active: boolean;
  ordreAffichage: number;
  creeLe: string;
}

export interface CreationOptions {
  fruits: string[];
  sauces: string[];
  cereales: string[];
}

export interface CustomCreation {
  size: CreationSize;
  selectedFruits: string[];
  selectedSauces: string[];
  selectedCereales: string[];
  totalPrice: number;
}

export type ProductCategory = string;

export interface ProductCategoryItem {
  id: number;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
}

export interface CartItem {
  id: string;
  product?: Product;
  customCreation?: CustomCreation;
  quantity: number;
  price: number;
  name: string;
  description?: string;
  image?: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
  deliveryFee?: number;
  totalWithDelivery?: number;
}

export interface Order {
  id: string;
  customer?: {
    id?: string;
    name?: string;
    phone?: string;
    address?: string;
    email?: string;
  } | null;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled' | 'confirmee' | 'livree' | 'en_preparation' | 'prete' | 'en_attente' | 'annulee';
  date: string;
  notes: string;
  // Propriétés pour la compatibilité descendante
  userId?: string;
  createdAt?: string | Date;
  customerInfo?: CustomerInfo;
  // Nouveaux champs pour la gestion des commandes
  deliveryLocation?: string; // Lieu de livraison (si collecté)
  whatsappLink?: string; // Lien de la conversation WhatsApp
  whatsappStatus?: 'pending' | 'sent'; // Statut de l'envoi WhatsApp
}

export interface CustomerInfo {
  name: string;
  phone: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  phone: string; // obligatoire
  email?: string;
  address?: string;
  orderHistory: Order[];
  purchaseFrequency: number; // fréquence d'achat (calculée)
  preferences: {
    favoriteYogurtTypes: string[]; // types de yaourt souvent commandés
  };
  status: 'regular' | 'new'; // client régulier / nouveau
  whatsappOffersEnabled: boolean; // option d'envoi d'offres spéciales via WhatsApp
  createdAt: string | Date;
  lastOrderDate?: string | Date;
  totalOrders: number;
  totalSpent: number;
}

export interface User {
  id: string;
  email?: string;
  name: string;
  phone: string;
  deliveryZoneId: string;
  orders: Order[];
  createdAt?: string | Date;
  blocked?: boolean; // Nouveau champ pour bloquer les utilisateurs
  role?: 'user' | 'admin' | 'delivery'; // Nouveau champ pour les rôles
}

// ===== TYPES POUR L'AUTHENTIFICATION JWT =====

export interface AuthUser {
  id: string;
  nomComplet: string;
  telephone: string;
  zoneLivraison: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  telephone: string;
  password: string;
  guestCart?: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }[];
}

export interface RegisterData {
  telephone: string;
  nomComplet: string;
  zoneLivraison: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface ApiResponse<T = unknown> {
  status: string;
  message: string;
  data?: T;
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<ApiResponse<AuthResponse>>;
  register: (data: RegisterData) => Promise<ApiResponse<AuthResponse>>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateUser: (user: AuthUser) => void;
}

export interface StoreHours {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  avatar?: string;
}

// ===== NOUVEAUX TYPES POUR L'API =====

export interface AboutData {
  title: string;
  description: string;
  values: Value[];
  missions: Mission[];
  stats: Stats;
}

export interface Value {
  title: string;
  description: string;
  icon: string;
}

export interface Mission {
  title: string;
  description: string;
  icon: string;
}

export interface Stats {
  satisfiedCustomers: number;
  uniqueFlavors: number;
  yearsExperience: number;
}

export interface Testimonial {
  id: number;
  name: string;
  location: string;
  rating: number;
  comment: string;
  avatar: string;
  date: string;
}

export interface ContactInfo {
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  hours: Record<string, DayHours>;
}

export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export interface SocialMedia {
  facebook: string;
  instagram: string;
  twitter: string;
  tiktok: string;
  whatsapp: string;
}

export interface Branding {
  logo: string;
  slogan: string;
  tagline: string;
}

// ===== NOUVEAUX TYPES POUR LE DASHBOARD =====

export interface DeliveryZone {
  id: string;
  name: string;
  areas: string[]; // Liste des quartiers/zones
  deliveryFee: number;
  estimatedTime: string; // ex: "30-45 min"
  active: boolean;
}

export interface DeliveryPerson {
  id: string;
  name: string;
  phone: string;
  email?: string;
  vehicle: string; // ex: "Moto", "Voiture", "Vélo"
  zones: string[]; // IDs des zones de livraison
  active: boolean;
  rating?: number;
  totalDeliveries?: number;
  createdAt: string;
}

export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'product' | 'category' | 'global';
  targetId?: string; // ID du produit ou catégorie
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startDate: string;
  endDate: string;
  active: boolean;
  usageLimit?: number;
  usageCount?: number;
  minimumOrder?: number;
  code?: string; // Code promo optionnel
  isCodeRequired?: boolean; // Si le code promo est requis
}

// ===== NOUVELLES INTERFACES POUR LES DONNÉES DES SECTIONS =====

export interface HeroData {
  title: string;
  subtitle: string;
  badge: string;
  features: HeroFeature[];
}

export interface HeroFeature {
  title: string;
  description: string;
}

export interface ContactSectionData {
  title: string;
  description: string;
  methods: ContactMethod[];
  socialLinks: SocialLink[];
  address: string;
  storeHours: StoreHour[];
}

export interface ContactMethod {
  title: string;
  description: string;
  action: string;
  primary?: boolean;
}

export interface SocialLink {
  name: string;
  handle: string;
  url: string;
}

export interface StoreHour {
  day: string;
  hours: string;
}

export interface CatalogSectionData {
  title: string;
  description: string;
  creationTitle: string;
  creationDescription: string;
  creationButtonText: string;
  emptyMessage: string;
  emptySubMessage: string;
}

export interface NavigationItem {
  name: string;
  href: string;
}