import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  Settings,
  LogOut,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MapPin,
  User,
  Plus,
  Edit,
  Trash2,
  Tag,
  Archive,
  Apple,
  Cookie,
  Wheat
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Order, Product, User as UserType, Customer, DeliveryZone, DeliveryPerson, Promotion, ProductCategory, StoreHours, ProductCategoryItem, CreationSize, CreationOptions } from '@/types';
import { OrderManagement } from '@/components/Admin/OrderManagement';
import { api } from '@/services/api';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
// Composants Chart.js importés directement

// Import direct des composants Chart.js
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler,
} from 'chart.js';

// Enregistrer les composants Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler
);

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  totalProducts: number;
  totalUsers: number;
  todayOrders: number;
  todayRevenue: number;
  weekOrders: number;
  weekRevenue: number;
  monthOrders: number;
  monthRevenue: number;
  activeCustomers: number;
  bestSellingProducts: Array<{ product: Product; totalSold: number; revenue: number }>;
  topFruits: Array<{ name: string; count: number }>;
  topSauces: Array<{ name: string; count: number }>;
  topCereales: Array<{ name: string; count: number }>;
  salesData: Array<{ date: string; revenue: number; orders: number }>;
  categoryData: Array<{ category: string; count: number; revenue: number }>;
  sizeData: Array<{ size: string; count: number; revenue: number }>;
  orderStatusData: Array<{ status: string; count: number }>;
  recentOrders: Order[];
}

export function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'products' | 'users' | 'customers' | 'analytics' | 'delivery' | 'promotions' | 'settings'>('overview');
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    todayOrders: 0,
    todayRevenue: 0,
    weekOrders: 0,
    weekRevenue: 0,
    monthOrders: 0,
    monthRevenue: 0,
    activeCustomers: 0,
    bestSellingProducts: [],
    topFruits: [],
    topSauces: [],
    topCereales: [],
    salesData: [],
    categoryData: [],
    sizeData: [],
    orderStatusData: [],
    recentOrders: []
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [deliveryPersons, setDeliveryPersons] = useState<DeliveryPerson[]>([]);
  const [allProductsForTab, setAllProductsForTab] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOrderManagementOpen, setIsOrderManagementOpen] = useState(false);

  // États pour les modals de livraison
  const [addZoneModal, setAddZoneModal] = useState(false);
  const [addDeliveryPersonModal, setAddDeliveryPersonModal] = useState(false);
  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);
  const [editingDeliveryPerson, setEditingDeliveryPerson] = useState<DeliveryPerson | null>(null);
  const [newZone, setNewZone] = useState<Partial<DeliveryZone>>({
    name: '',
    areas: [],
    deliveryFee: 0,
    estimatedTime: '',
    active: true
  });
  const [newDeliveryPerson, setNewDeliveryPerson] = useState<Partial<DeliveryPerson>>({
    name: '',
    phone: '',
    email: '',
    vehicle: '',
    zones: [],
    active: true,
    rating: 0,
    totalDeliveries: 0
  });
  const [zoneAreasInput, setZoneAreasInput] = useState('');
  const [deliveryPersonZonesInput, setDeliveryPersonZonesInput] = useState<string[]>([]);

  // États pour les horaires d'ouverture
  const [storeHours, setStoreHours] = useState<StoreHours[]>([]);
  const [editingHours, setEditingHours] = useState<StoreHours[]>([
    { day: 'lundi', open: '07:00', close: '16:00', closed: false },
    { day: 'mardi', open: '07:00', close: '16:00', closed: false },
    { day: 'mercredi', open: '07:00', close: '16:00', closed: false },
    { day: 'jeudi', open: '07:00', close: '16:00', closed: false },
    { day: 'vendredi', open: '07:00', close: '16:00', closed: false },
    { day: 'samedi', open: '07:00', close: '16:00', closed: false },
    { day: 'dimanche', open: '00:00', close: '00:00', closed: true },
  ]);

  // États pour les catégories de produits
  const [productCategories, setProductCategories] = useState<ProductCategoryItem[]>(() => {
    // Charger depuis localStorage si disponible
    const stored = localStorage.getItem('milna-product-categories');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error('Erreur lors du chargement des catégories depuis localStorage:', error);
      }
    }
    // Valeurs par défaut
    return [
      { id: 1, name: 'Crémeux', description: 'Yaourts crémeux et onctueux', active: true, createdAt: new Date().toISOString() },
      { id: 2, name: 'Liquide', description: 'Yaourts liquides rafraîchissants', active: true, createdAt: new Date().toISOString() },
      { id: 3, name: 'Création', description: 'Créations personnalisées', active: true, createdAt: new Date().toISOString() },
    ];
  });
  const [addCategoryModal, setAddCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategoryItem | null>(null);
  const [newCategory, setNewCategory] = useState<Partial<ProductCategoryItem>>({
    name: '',
    description: '',
    active: true
  });

  // États pour les options de création
  const [creationSizes, setCreationSizes] = useState<CreationSize[]>([
    { id: 1, nom: 'moyen', prix: 2500, maxFruits: 1, maxSauces: 1, cerealesAutorise: true, active: true, ordreAffichage: 1, creeLe: new Date().toISOString() },
    { id: 2, nom: 'maxi', prix: 3500, maxFruits: 2, maxSauces: 2, cerealesAutorise: true, active: true, ordreAffichage: 2, creeLe: new Date().toISOString() }
  ]);
  const [creationOptions, setCreationOptions] = useState<CreationOptions>({
    fruits: [
      "Fraise", "Banane", "Mangue", "Ananas", "Kiwi", "Passion",
      "Pomme", "Poire", "Raisin", "Orange", "Citron", "Myrtille"
    ],
    sauces: [
      "Caramel", "Chocolat", "Miel", "Confiture de fraise",
      "Confiture d'abricot", "Nutella", "Sirop d'érable", "Coulis de fruits"
    ],
    cereales: [
      "Granola", "Flocons d'avoine", "Céréales au miel", "Muesli",
      "Pépites de chocolat", "Noix concassées", "Amandes effilées"
    ]
  });
  const [addSizeModal, setAddSizeModal] = useState(false);
  const [editingSize, setEditingSize] = useState<CreationSize | null>(null);
  const [newSize, setNewSize] = useState<Partial<CreationSize>>({
    nom: '',
    prix: 0,
    maxFruits: 1,
    maxSauces: 1,
    cerealesAutorise: true
  });
  const [newFruit, setNewFruit] = useState('');
  const [newSauce, setNewSauce] = useState('');
  const [newCereale, setNewCereale] = useState('');
  const [fruitsModal, setFruitsModal] = useState(false);
  const [saucesModal, setSaucesModal] = useState(false);
  const [cerealesModal, setCerealesModal] = useState(false);
  const [bulkFruits, setBulkFruits] = useState('');
  const [bulkSauces, setBulkSauces] = useState('');
  const [bulkCereales, setBulkCereales] = useState('');
  const [editingFruit, setEditingFruit] = useState<string | null>(null);
  const [editingSauce, setEditingSauce] = useState<string | null>(null);
  const [editingCereale, setEditingCereale] = useState<string | null>(null);
  const [editFruitValue, setEditFruitValue] = useState('');
  const [editSauceValue, setEditSauceValue] = useState('');
  const [editCerealeValue, setEditCerealeValue] = useState('');

  // États pour les modals et messages
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; item?: Product | UserType; type: 'product' | 'user' }>({ isOpen: false, type: 'product' });
  const [addProductModal, setAddProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: 'cremeux',
    available: true,
    image: ''
  });
  const [imageUploadMode, setImageUploadMode] = useState<'dropdown' | 'upload'>('dropdown');
  const [uploadedImageFile, setUploadedImageFile] = useState<File | null>(null);
  const [editImageUploadMode, setEditImageUploadMode] = useState<'dropdown' | 'upload'>('dropdown');
  const [editUploadedImageFile, setEditUploadedImageFile] = useState<File | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isSuccessToastVisible, setIsSuccessToastVisible] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Synchroniser editingHours avec storeHours quand ils changent
  useEffect(() => {
    if (storeHours.length > 0) {
      setEditingHours(storeHours);
    }
  }, [storeHours]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Utiliser des données vides par défaut
      const productsFromAPI: Product[] = [];
      const ordersFromAPI: Order[] = [];
      const usersFromAPI: UserType[] = [];
      const deliveryZonesFromAPI: DeliveryZone[] = [];
      const deliveryPersonsFromAPI: DeliveryPerson[] = [];
      const storeHoursFromAPI: StoreHours[] = [];
      const productCategoriesFromAPI: ProductCategoryItem[] = [];
      const creationSizesFromAPI: CreationSize[] = [];
      const creationOptionsFromAPI: CreationOptions = {
        fruits: [],
        sauces: [],
        cereales: []
      };

      // Filtrer les produits archivés pour le dashboard
      const activeProducts = productsFromAPI.filter(product => !product.archived);

      // Séparer les utilisateurs normaux de l'admin
      const regularUsers = usersFromAPI.filter(user => user.role !== 'admin');

      setOrders(ordersFromAPI);
      setProducts(activeProducts);
      setAllProductsForTab(productsFromAPI);
      setUsers(regularUsers);
      setDeliveryZones(deliveryZonesFromAPI);
      setDeliveryPersons(deliveryPersonsFromAPI);
      setStoreHours(storeHoursFromAPI);
      setEditingHours(storeHoursFromAPI.length > 0 ? storeHoursFromAPI : editingHours);
      setProductCategories(productCategoriesFromAPI);
      setCreationSizes(creationSizesFromAPI);
      setCreationOptions(creationOptionsFromAPI);

      // Calculer les données clients à partir des commandes
      const customersData = calculateCustomersFromOrders(ordersFromAPI);
      setCustomers(customersData);

      // Calculer les statistiques avec les données vides
      const totalOrders = ordersFromAPI.length;
      const totalRevenue = ordersFromAPI
        .filter(order => order.status !== 'cancelled')
        .reduce((sum, order) => sum + order.total, 0);

      const pendingOrders = ordersFromAPI.filter(order => order.status === 'pending').length;
      const totalProducts = productsFromAPI.filter(p => !p.archived).length;
      const totalUsers = usersFromAPI.filter(u => u.role !== 'admin').length;

      const activeCustomers = usersFromAPI.filter(user =>
        user.role !== 'admin' &&
        !user.blocked &&
        user.orders &&
        user.orders.length > 0
      ).length;

      // Données pour les graphiques (vides si pas de données)
      const salesData = [];
      const categoryData = [];
      const sizeData = [];
      const topFruits = [];
      const topSauces = [];
      const topCereales = [];

      // Produits les plus vendus
      const productSales = new Map<string, { product: Product; totalSold: number; revenue: number }>();

      ordersFromAPI.forEach(order => {
        if (order.status !== 'cancelled') {
          order.items.forEach(item => {
            if (item.product) {
              const productId = item.product.id;
              const existing = productSales.get(productId);
              if (existing) {
                existing.totalSold += item.quantity;
                existing.revenue += item.price * item.quantity;
              } else {
                productSales.set(productId, {
                  product: item.product,
                  totalSold: item.quantity,
                  revenue: item.price * item.quantity
                });
              }
            }
          });
        }
      });

      const bestSellingProducts = Array.from(productSales.values())
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, 5);

      // Commandes récentes
      const recentOrders = ordersFromAPI
        .sort((a, b) => new Date(b.date || b.createdAt || '').getTime() - new Date(a.date || a.createdAt || '').getTime())
        .slice(0, 5);

      // Statistiques temporelles
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayOrders = ordersFromAPI.filter(order => {
        const orderDate = new Date(order.date || order.createdAt || '');
        return orderDate >= today;
      }).length;

      const todayRevenue = ordersFromAPI
        .filter(order => {
          const orderDate = new Date(order.date || order.createdAt || '');
          return orderDate >= today && order.status !== 'cancelled';
        })
        .reduce((sum, order) => sum + order.total, 0);

      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - 7);
      const weekOrders = ordersFromAPI.filter(order => {
        const orderDate = new Date(order.date || order.createdAt || '');
        return orderDate >= weekStart;
      }).length;

      const weekRevenue = ordersFromAPI
        .filter(order => {
          const orderDate = new Date(order.date || order.createdAt || '');
          return orderDate >= weekStart && order.status !== 'cancelled';
        })
        .reduce((sum, order) => sum + order.total, 0);

      const monthStart = new Date(today);
      monthStart.setDate(1);
      const monthOrders = ordersFromAPI.filter(order => {
        const orderDate = new Date(order.date || order.createdAt || '');
        return orderDate >= monthStart;
      }).length;

      const monthRevenue = ordersFromAPI
        .filter(order => {
          const orderDate = new Date(order.date || order.createdAt || '');
          return orderDate >= monthStart && order.status !== 'cancelled';
        })
        .reduce((sum, order) => sum + order.total, 0);

      const orderStatusData = [
        { status: 'En attente', count: ordersFromAPI.filter(o => o.status === 'pending').length },
        { status: 'Confirmée', count: ordersFromAPI.filter(o => o.status === 'confirmed').length },
        { status: 'Prête', count: ordersFromAPI.filter(o => o.status === 'ready').length },
        { status: 'Livrée', count: ordersFromAPI.filter(o => o.status === 'delivered').length },
        { status: 'Annulée', count: ordersFromAPI.filter(o => o.status === 'cancelled').length }
      ];

      setStats({
        totalOrders,
        totalRevenue,
        pendingOrders,
        totalProducts,
        totalUsers,
        todayOrders,
        todayRevenue,
        weekOrders,
        weekRevenue,
        monthOrders,
        monthRevenue,
        activeCustomers,
        bestSellingProducts,
        topFruits,
        topSauces,
        topCereales,
        salesData,
        categoryData,
        sizeData,
        orderStatusData,
        recentOrders
      });
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('milna-user');
    navigate('/');
    window.location.reload();
  };

  const displaySuccessToast = (message: string) => {
    setSuccessMessage(message);
    setIsSuccessToastVisible(true);
    setTimeout(() => setIsSuccessToastVisible(false), 3000);
  };

  // Fonction pour calculer les données clients à partir des commandes
  const calculateCustomersFromOrders = (orders: Order[]): Customer[] => {
    const customerMap = new Map<string, Customer>();

    orders.forEach(order => {
      if (order.customer?.phone) {
        const phone = order.customer.phone;
        const existingCustomer = customerMap.get(phone);

        if (existingCustomer) {
          // Mettre à jour les données existantes
          existingCustomer.orderHistory.push(order);
          existingCustomer.totalOrders += 1;
          existingCustomer.totalSpent += order.total;

          // Mettre à jour la dernière commande
          const orderDate = new Date(order.date || order.createdAt || '');
          if (!existingCustomer.lastOrderDate || orderDate > new Date(existingCustomer.lastOrderDate)) {
            existingCustomer.lastOrderDate = orderDate.toISOString();
          }

          // Mettre à jour les préférences (types de yaourt)
          order.items.forEach(item => {
            if (item.product?.name && !existingCustomer.preferences.favoriteYogurtTypes.includes(item.product.name)) {
              existingCustomer.preferences.favoriteYogurtTypes.push(item.product.name);
            }
          });
        } else {
          // Créer un nouveau client
          const customer: Customer = {
            id: `customer-${phone}`,
            firstName: order.customer.name?.split(' ')[0] || '',
            lastName: order.customer.name?.split(' ').slice(1).join(' ') || '',
            phone: phone,
            email: order.customer.email,
            address: order.customer.address,
            orderHistory: [order],
            purchaseFrequency: 0, // Sera calculé plus tard
            preferences: {
              favoriteYogurtTypes: order.items.map(item => item.product?.name || '').filter(name => name.length > 0)
            },
            status: 'new', // Par défaut nouveau
            whatsappOffersEnabled: false,
            createdAt: order.date || order.createdAt || new Date().toISOString(),
            lastOrderDate: order.date || order.createdAt || new Date().toISOString(),
            totalOrders: 1,
            totalSpent: order.total
          };
          customerMap.set(phone, customer);
        }
      }
    });

    // Calculer la fréquence d'achat et déterminer le statut
    const customers = Array.from(customerMap.values());
    customers.forEach(customer => {
      const now = new Date();
      const firstOrderDate = new Date(customer.createdAt);
      const daysSinceFirstOrder = Math.max(1, (now.getTime() - firstOrderDate.getTime()) / (1000 * 60 * 60 * 24));

      customer.purchaseFrequency = customer.totalOrders / daysSinceFirstOrder; // commandes par jour

      // Déterminer le statut (simple logique)
      if (customer.totalOrders >= 5 || customer.purchaseFrequency >= 0.1) {
        customer.status = 'regular';
      } else {
        customer.status = 'new';
      }
    });

    return customers;
  };

  // ===== FONCTIONS POUR LES ZONES DE LIVRAISON =====
  const handleAddZone = async () => {
    if (!newZone.name || !newZone.estimatedTime) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      const areas = zoneAreasInput.split(',').map(area => area.trim()).filter(area => area.length > 0);
      if (areas.length === 0) {
        alert('Veuillez ajouter au moins une zone');
        return;
      }

      const zoneToCreate: DeliveryZone = {
        id: Date.now().toString(),
        name: newZone.name,
        areas: areas,
        deliveryFee: newZone.deliveryFee || 0,
        estimatedTime: newZone.estimatedTime,
        active: newZone.active ?? true
      };

      // Simulation d'ajout local
      setDeliveryZones(prev => [...prev, zoneToCreate]);
      await loadDashboardData(); // Recharger toutes les données

      setNewZone({
        name: '',
        areas: [],
        deliveryFee: 0,
        estimatedTime: '',
        active: true
      });
      setZoneAreasInput('');
      setAddZoneModal(false);
      displaySuccessToast(`Zone "${zoneToCreate.name}" ajoutée avec succès`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la zone:', error);
    }
  };

  const handleEditZone = (zone: DeliveryZone) => {
    setEditingZone(zone);
    setZoneAreasInput(zone.areas.join(', '));
  };

  const handleSaveZone = async () => {
    if (!editingZone) return;

    try {
      const updatedZone = {
        ...editingZone,
        areas: zoneAreasInput.split(',').map(area => area.trim()).filter(area => area.length > 0)
      };

      // Simulation de modification locale
      setDeliveryZones(prev => prev.map(zone => zone.id === updatedZone.id ? updatedZone : zone));
      await loadDashboardData(); // Recharger toutes les données

      setEditingZone(null);
      setZoneAreasInput('');
      displaySuccessToast(`Zone "${updatedZone.name}" modifiée avec succès`);
    } catch (error) {
      console.error('Erreur lors de la modification de la zone:', error);
    }
  };

  const handleDeleteZone = async (zoneId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette zone ?')) return;

    try {
      // Simulation de suppression locale
      setDeliveryZones(prev => prev.filter(zone => zone.id !== zoneId));
      await loadDashboardData(); // Recharger toutes les données
      displaySuccessToast('Zone supprimée avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression de la zone:', error);
    }
  };

  const handleToggleZoneStatus = async (zoneId: string, currentStatus: boolean) => {
    try {
      // Simulation de mise à jour locale
      setDeliveryZones(prev => prev.map(zone =>
        zone.id === zoneId ? { ...zone, active: !currentStatus } : zone
      ));
      await loadDashboardData(); // Recharger toutes les données
      displaySuccessToast(`Zone ${!currentStatus ? 'activée' : 'désactivée'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    }
  };

  // ===== FONCTIONS POUR LES LIVREURS =====
  const handleAddDeliveryPerson = async () => {
    if (!newDeliveryPerson.name || !newDeliveryPerson.phone || !newDeliveryPerson.vehicle) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      const zones = deliveryPersonZonesInput;

      const personToCreate: DeliveryPerson = {
        id: Date.now().toString(),
        name: newDeliveryPerson.name,
        phone: newDeliveryPerson.phone,
        email: newDeliveryPerson.email || '',
        vehicle: newDeliveryPerson.vehicle,
        zones: zones,
        active: newDeliveryPerson.active ?? true,
        rating: newDeliveryPerson.rating || 0,
        totalDeliveries: newDeliveryPerson.totalDeliveries || 0,
        createdAt: new Date().toISOString()
      };

      // Simulation d'ajout local
      setDeliveryPersons(prev => [...prev, personToCreate]);
      await loadDashboardData(); // Recharger toutes les données

      setNewDeliveryPerson({
        name: '',
        phone: '',
        email: '',
        vehicle: '',
        zones: [],
        active: true,
        rating: 0,
        totalDeliveries: 0
      });
      setDeliveryPersonZonesInput([]);
      setAddDeliveryPersonModal(false);
      displaySuccessToast(`Livreur "${personToCreate.name}" ajouté avec succès`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout du livreur:', error);
    }
  };

  const handleEditDeliveryPerson = (person: DeliveryPerson) => {
    setEditingDeliveryPerson(person);
    setDeliveryPersonZonesInput(person.zones);
  };

  const handleSaveDeliveryPerson = async () => {
    if (!editingDeliveryPerson) return;

    try {
      const updatedPerson = {
        ...editingDeliveryPerson,
        zones: deliveryPersonZonesInput
      };

      // Simulation de modification locale
      setDeliveryPersons(prev => prev.map(person => person.id === updatedPerson.id ? updatedPerson : person));
      await loadDashboardData(); // Recharger toutes les données

      setEditingDeliveryPerson(null);
      setDeliveryPersonZonesInput([]);
      displaySuccessToast(`Livreur "${updatedPerson.name}" modifié avec succès`);
    } catch (error) {
      console.error('Erreur lors de la modification du livreur:', error);
    }
  };

  const handleDeleteDeliveryPerson = async (personId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce livreur ?')) return;

    try {
      // Simulation de suppression locale
      setDeliveryPersons(prev => prev.filter(person => person.id !== personId));
      await loadDashboardData(); // Recharger toutes les données
      displaySuccessToast('Livreur supprimé avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression du livreur:', error);
    }
  };

  const handleToggleDeliveryPersonStatus = async (personId: string, currentStatus: boolean) => {
    try {
      // Simulation de mise à jour locale
      setDeliveryPersons(prev => prev.map(person =>
        person.id === personId ? { ...person, active: !currentStatus } : person
      ));
      await loadDashboardData(); // Recharger toutes les données
      displaySuccessToast(`Livreur ${!currentStatus ? 'activé' : 'désactivé'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    }
  };

  // ===== FONCTIONS POUR LES HORAIRES D'OUVERTURE =====
  const handleUpdateStoreHours = async () => {
    try {
      // Simulation de mise à jour locale
      setStoreHours(editingHours);
      displaySuccessToast('Horaires d\'ouverture mis à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour des horaires:', error);
    }
  };

  const handleHourChange = (dayIndex: number, field: 'open' | 'close', value: string) => {
    const updatedHours = [...editingHours];
    updatedHours[dayIndex] = { ...updatedHours[dayIndex], [field]: value };
    setEditingHours(updatedHours);
  };

  const handleClosedChange = (dayIndex: number, closed: boolean) => {
    const updatedHours = [...editingHours];
    updatedHours[dayIndex] = { ...updatedHours[dayIndex], closed };
    setEditingHours(updatedHours);
  };

  // ===== FONCTIONS POUR LES CATÉGORIES =====
  const handleAddCategory = async () => {
    if (!newCategory.name) {
      alert('Veuillez saisir un nom pour la catégorie');
      return;
    }

    try {
      const categoryToCreate: ProductCategoryItem = {
        id: Date.now(),
        name: newCategory.name,
        description: newCategory.description || '',
        active: newCategory.active ?? true,
        createdAt: new Date().toISOString()
      };

      // Simulation d'ajout local
      setProductCategories(prev => [...prev, categoryToCreate]);
      localStorage.setItem('milna-product-categories', JSON.stringify([...productCategories, categoryToCreate]));
      await loadDashboardData();

      setNewCategory({
        name: '',
        description: '',
        active: true
      });
      setAddCategoryModal(false);
      displaySuccessToast(`Catégorie "${categoryToCreate.name}" ajoutée avec succès`);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la catégorie:', error);
    }
  };

  const handleEditCategory = (category: ProductCategoryItem) => {
    setEditingCategory(category);
  };

  const handleSaveCategory = async () => {
    if (!editingCategory) return;

    try {
      // Simulation de modification locale
      setProductCategories(prev => prev.map(cat => cat.id === editingCategory.id ? editingCategory : cat));
      localStorage.setItem('milna-product-categories', JSON.stringify(productCategories.map(cat => cat.id === editingCategory.id ? editingCategory : cat)));
      await loadDashboardData();

      setEditingCategory(null);
      displaySuccessToast(`Catégorie "${editingCategory.name}" modifiée avec succès`);
    } catch (error) {
      console.error('Erreur lors de la modification de la catégorie:', error);
    }
  };

  const handleDeleteCategory = async (categoryId: string, categoryName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${categoryName}" ?`)) return;

    try {
      // Simulation de suppression locale
      setProductCategories(prev => prev.filter(cat => cat.id !== categoryId));
      localStorage.setItem('milna-product-categories', JSON.stringify(productCategories.filter(cat => cat.id !== categoryId)));
      await loadDashboardData();
      displaySuccessToast(`Catégorie "${categoryName}" supprimée avec succès`);
    } catch (error) {
      console.error('Erreur lors de la suppression de la catégorie:', error);
    }
  };

  const handleToggleCategoryStatus = async (categoryId: string, currentStatus: boolean) => {
    try {
      // Simulation de mise à jour locale
      setProductCategories(prev => prev.map(cat =>
        cat.id === categoryId ? { ...cat, active: !currentStatus } : cat
      ));
      localStorage.setItem('milna-product-categories', JSON.stringify(productCategories.map(cat =>
        cat.id === categoryId ? { ...cat, active: !currentStatus } : cat
      )));
      await loadDashboardData();
      displaySuccessToast(`Catégorie ${!currentStatus ? 'activée' : 'désactivée'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    }
  };

  // ===== FONCTIONS POUR LES OPTIONS DE CRÉATION =====
  const handleAddSize = async () => {
    if (!newSize.nom || newSize.prix === undefined) {
      alert('Veuillez saisir un nom et un prix pour la taille');
      return;
    }

    // Vérifier si la taille existe déjà
    if (creationSizes.some(s => s.nom.toLowerCase() === newSize.nom!.toLowerCase())) {
      alert('Une taille avec ce nom existe déjà');
      return;
    }

    // Pour l'instant, on simule l'ajout en localStorage
    const newId = Math.max(...creationSizes.map(s => s.id), 0) + 1;
    const updatedSizes = [...creationSizes, {
      id: newId,
      nom: newSize.nom,
      prix: newSize.prix,
      maxFruits: newSize.maxFruits || 1,
      maxSauces: newSize.maxSauces || 1,
      cerealesAutorise: newSize.cerealesAutorise ?? true,
      active: true,
      ordreAffichage: creationSizes.length + 1,
      creeLe: new Date().toISOString()
    }];

    localStorage.setItem('milna-creation-sizes', JSON.stringify(updatedSizes));
    setCreationSizes(updatedSizes);

    setNewSize({
      nom: '',
      prix: 0,
      maxFruits: 1,
      maxSauces: 1,
      cerealesAutorise: true
    });
    setAddSizeModal(false);
    displaySuccessToast(`Taille "${newSize.nom}" ajoutée avec succès`);
  };

  const handleEditSize = (size: CreationSize) => {
    setEditingSize(size);
  };

  const handleSaveSize = async () => {
    if (!editingSize) return;

    // Vérifier si le nouveau nom existe déjà (sauf pour la taille actuelle)
    const nameExists = creationSizes.some(s =>
      s.nom.toLowerCase() === editingSize.nom.toLowerCase() && s.nom !== editingSize.nom
    );
    if (nameExists) {
      alert('Une taille avec ce nom existe déjà');
      return;
    }

    const updatedSizes = creationSizes.map(s =>
      s.nom === editingSize.nom ? editingSize : s
    );

    localStorage.setItem('milna-creation-sizes', JSON.stringify(updatedSizes));
    setCreationSizes(updatedSizes);
    setEditingSize(null);
    displaySuccessToast(`Taille "${editingSize.nom}" modifiée avec succès`);
  };

  const handleDeleteSize = async (sizeName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la taille "${sizeName}" ?`)) return;

    const updatedSizes = creationSizes.filter(s => s.nom !== sizeName);
    localStorage.setItem('milna-creation-sizes', JSON.stringify(updatedSizes));
    setCreationSizes(updatedSizes);
    displaySuccessToast(`Taille "${sizeName}" supprimée avec succès`);
  };

  const handleAddFruit = async () => {
    if (!newFruit.trim()) return;

    const updatedOptions = {
      ...creationOptions,
      fruits: [...creationOptions.fruits, newFruit.trim()]
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setNewFruit('');
    displaySuccessToast(`Fruit "${newFruit.trim()}" ajouté avec succès`);
  };

  const handleRemoveFruit = async (fruit: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${fruit}" ?`)) return;

    const updatedOptions = {
      ...creationOptions,
      fruits: creationOptions.fruits.filter(f => f !== fruit)
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    displaySuccessToast(`Fruit "${fruit}" supprimé avec succès`);
  };

  const handleAddSauce = async () => {
    if (!newSauce.trim()) return;

    const updatedOptions = {
      ...creationOptions,
      sauces: [...creationOptions.sauces, newSauce.trim()]
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setNewSauce('');
    displaySuccessToast(`Sauce "${newSauce.trim()}" ajoutée avec succès`);
  };

  const handleRemoveSauce = async (sauce: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${sauce}" ?`)) return;

    const updatedOptions = {
      ...creationOptions,
      sauces: creationOptions.sauces.filter(s => s !== sauce)
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    displaySuccessToast(`Sauce "${sauce}" supprimée avec succès`);
  };

  const handleAddCereale = async () => {
    if (!newCereale.trim()) return;

    const updatedOptions = {
      ...creationOptions,
      cereales: [...creationOptions.cereales, newCereale.trim()]
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setNewCereale('');
    displaySuccessToast(`Céréale "${newCereale.trim()}" ajoutée avec succès`);
  };

  const handleRemoveCereale = async (cereale: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${cereale}" ?`)) return;

    const updatedOptions = {
      ...creationOptions,
      cereales: creationOptions.cereales.filter(c => c !== cereale)
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    displaySuccessToast(`Céréale "${cereale}" supprimée avec succès`);
  };

  // ===== FONCTIONS POUR L'AJOUT EN MASSE =====
  const handleBulkAddFruits = async () => {
    if (!bulkFruits.trim()) return;

    const newFruits = bulkFruits
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0 && !creationOptions.fruits.includes(f));

    if (newFruits.length === 0) {
      alert('Aucun nouveau fruit à ajouter ou tous existent déjà');
      return;
    }

    const updatedOptions = {
      ...creationOptions,
      fruits: [...creationOptions.fruits, ...newFruits]
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setBulkFruits('');
    setFruitsModal(false);
    displaySuccessToast(`${newFruits.length} fruit(s) ajouté(s) avec succès`);
  };

  const handleBulkAddSauces = async () => {
    if (!bulkSauces.trim()) return;

    const newSauces = bulkSauces
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !creationOptions.sauces.includes(s));

    if (newSauces.length === 0) {
      alert('Aucune nouvelle sauce à ajouter ou toutes existent déjà');
      return;
    }

    const updatedOptions = {
      ...creationOptions,
      sauces: [...creationOptions.sauces, ...newSauces]
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setBulkSauces('');
    setSaucesModal(false);
    displaySuccessToast(`${newSauces.length} sauce(s) ajoutée(s) avec succès`);
  };

  const handleBulkAddCereales = async () => {
    if (!bulkCereales.trim()) return;

    const newCereales = bulkCereales
      .split('\n')
      .map(c => c.trim())
      .filter(c => c.length > 0 && !creationOptions.cereales.includes(c));

    if (newCereales.length === 0) {
      alert('Aucune nouvelle céréale à ajouter ou toutes existent déjà');
      return;
    }

    const updatedOptions = {
      ...creationOptions,
      cereales: [...creationOptions.cereales, ...newCereales]
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setBulkCereales('');
    setCerealesModal(false);
    displaySuccessToast(`${newCereales.length} céréale(s) ajoutée(s) avec succès`);
  };

  // ===== FONCTIONS DE MODIFICATION =====
  const startEditingFruit = (fruit: string) => {
    setEditingFruit(fruit);
    setEditFruitValue(fruit);
  };

  const saveEditingFruit = async () => {
    if (!editFruitValue.trim() || editFruitValue.trim() === editingFruit) {
      setEditingFruit(null);
      return;
    }

    if (creationOptions.fruits.includes(editFruitValue.trim())) {
      alert('Ce fruit existe déjà');
      return;
    }

    const updatedOptions = {
      ...creationOptions,
      fruits: creationOptions.fruits.map(f => f === editingFruit ? editFruitValue.trim() : f)
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setEditingFruit(null);
    displaySuccessToast(`Fruit modifié avec succès`);
  };

  const cancelEditingFruit = () => {
    setEditingFruit(null);
    setEditFruitValue('');
  };

  const startEditingSauce = (sauce: string) => {
    setEditingSauce(sauce);
    setEditSauceValue(sauce);
  };

  const saveEditingSauce = async () => {
    if (!editSauceValue.trim() || editSauceValue.trim() === editingSauce) {
      setEditingSauce(null);
      return;
    }

    if (creationOptions.sauces.includes(editSauceValue.trim())) {
      alert('Cette sauce existe déjà');
      return;
    }

    const updatedOptions = {
      ...creationOptions,
      sauces: creationOptions.sauces.map(s => s === editingSauce ? editSauceValue.trim() : s)
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setEditingSauce(null);
    displaySuccessToast(`Sauce modifiée avec succès`);
  };

  const cancelEditingSauce = () => {
    setEditingSauce(null);
    setEditSauceValue('');
  };

  const startEditingCereale = (cereale: string) => {
    setEditingCereale(cereale);
    setEditCerealeValue(cereale);
  };

  const saveEditingCereale = async () => {
    if (!editCerealeValue.trim() || editCerealeValue.trim() === editingCereale) {
      setEditingCereale(null);
      return;
    }

    if (creationOptions.cereales.includes(editCerealeValue.trim())) {
      alert('Cette céréale existe déjà');
      return;
    }

    const updatedOptions = {
      ...creationOptions,
      cereales: creationOptions.cereales.map(c => c === editingCereale ? editCerealeValue.trim() : c)
    };

    localStorage.setItem('milna-creation-options', JSON.stringify(updatedOptions));
    setCreationOptions(updatedOptions);
    setEditingCereale(null);
    displaySuccessToast(`Céréale modifiée avec succès`);
  };

  const cancelEditingCereale = () => {
    setEditingCereale(null);
    setEditCerealeValue('');
  };

  const handleDeleteProduct = (product: Product) => {
    setDeleteModal({ isOpen: true, item: product, type: 'product' });
  };

  const handleDeleteUser = (user: UserType) => {
    setDeleteModal({ isOpen: true, item: user, type: 'user' });
  };

  const confirmDelete = () => {
    if (!deleteModal.item) return;

    try {
      if (deleteModal.type === 'product') {
        // Simulation de suppression locale
        setAllProductsForTab(prev => prev.filter(product => product.id !== deleteModal.item!.id));
        setProducts(prev => prev.filter(product => product.id !== deleteModal.item!.id));
        displaySuccessToast(`Produit "${deleteModal.item.name}" supprimé avec succès`);
      } else {
        // Simulation de suppression locale
        setUsers(prev => prev.filter(user => user.id !== deleteModal.item!.id));
        displaySuccessToast(`Utilisateur "${deleteModal.item.name}" supprimé avec succès`);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    } finally {
      setDeleteModal({ isOpen: false, type: 'product' });
    }
  };

  const handleAddProduct = async () => {
    try {
      const formData = new FormData();

      // Ajouter les données du produit
      formData.append('name', newProduct.name || '');
      formData.append('description', newProduct.description || '');
      formData.append('price', (newProduct.price || 0).toString());
      formData.append('category', newProduct.category || 'cremeux');
      formData.append('available', (newProduct.available ?? true).toString());

      // Ajouter l'image si elle existe
      if (imageUploadMode === 'upload' && uploadedImageFile) {
        formData.append('image', uploadedImageFile);
      } else if (newProduct.image && newProduct.image !== '') {
        // Si c'est une image existante, on peut l'ajouter comme URL
        formData.append('imageUrl', newProduct.image);
      }

      // Simulation de création locale (pas d'API)
      const createdProduct: Product = {
        id: Date.now().toString(),
        name: newProduct.name || '',
        description: newProduct.description || '',
        price: newProduct.price || 0,
        category: newProduct.category || 'cremeux',
        available: newProduct.available ?? true,
        image: newProduct.image || '',
        archived: false
      };

      // Mettre à jour l'état local avec le produit créé
      setAllProductsForTab(prev => [...prev, createdProduct]);
      setProducts(prev => [...prev, createdProduct]);

      displaySuccessToast(`Produit "${createdProduct.name}" ajouté avec succès`);

      // Reset form
      setNewProduct({
        name: '',
        description: '',
        price: 0,
        category: 'cremeux',
        available: true,
        image: ''
      });
      setUploadedImageFile(null);
      setAddProductModal(false);
    } catch (error) {
      console.error('Erreur lors de l\'ajout du produit:', error);
      displaySuccessToast('Erreur lors de l\'ajout du produit. Veuillez réessayer.');
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedImageFile(file);
      // Créer une URL temporaire pour preview
      const previewUrl = URL.createObjectURL(file);
      setNewProduct({...newProduct, image: previewUrl});
    }
  };

  const handleEditImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditUploadedImageFile(file);
      // Créer une URL temporaire pour preview
      const previewUrl = URL.createObjectURL(file);
      // Cette fonction sera appelée depuis le composant ProductsTab
      // où editingProduct et setEditingProduct sont disponibles
    }
  };

  // Liste des images disponibles pour le dropdown
  const availableImages = [
    { value: '/src/assets/yogurt-nature.jpg', label: 'Yaourt Nature' },
    { value: '/src/assets/yogurt-liquid.jpg', label: 'Yaourt Liquide' },
    { value: '/src/assets/yogurt-creation.jpg', label: 'Création Personnalisée' },
    { value: '/src/assets/hero-banner.jpg', label: 'Bannière Héro' }
  ];

  const StatCard = ({ title, value, icon: Icon, trend, color }: {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    trend?: string;
    color: string;
  }) => (
    <div className={cn('bg-card rounded-lg p-6 border border-border', color)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {trend && (
            <p className="text-xs text-muted-foreground mt-1">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              {trend}
            </p>
          )}
        </div>
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
    </div>
  );

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          title="Commandes totales"
          value={stats.totalOrders}
          icon={ShoppingCart}
          trend="+12% ce mois"
          color="hover:shadow-blue-500/10"
        />
        <StatCard
          title="Revenus totaux"
          value={`${stats.totalRevenue.toLocaleString()} FCFA`}
          icon={DollarSign}
          trend="+8% ce mois"
          color="hover:shadow-green-500/10"
        />
        <StatCard
          title="Clients actifs"
          value={stats.activeCustomers}
          icon={Users}
          trend="+5% ce mois"
          color="hover:shadow-indigo-500/10"
        />
        <StatCard
          title="Commandes en attente"
          value={stats.pendingOrders}
          icon={Clock}
          color="hover:shadow-orange-500/10"
        />
        <StatCard
          title="Produits actifs"
          value={stats.totalProducts}
          icon={Package}
          color="hover:shadow-purple-500/10"
        />
      </div>
       {/* Actions rapides */}
      <div className="bg-card rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setIsOrderManagementOpen(true)}
            className="flex items-center space-x-3 p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
          >
            <ShoppingCart className="h-6 w-6 text-primary" />
            <div>
              <p className="font-medium">Gérer les commandes</p>
              <p className="text-sm text-muted-foreground">Voir et traiter les commandes</p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className="flex items-center space-x-3 p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
          >
            <Package className="h-6 w-6 text-primary" />
            <div>
              <p className="font-medium">Gérer les produits</p>
              <p className="text-sm text-muted-foreground">Ajouter/modifier les produits</p>
            </div>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className="flex items-center space-x-3 p-4 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
          >
            <Users className="h-6 w-6 text-primary" />
            <div>
              <p className="font-medium">Gérer les utilisateurs</p>
              <p className="text-sm text-muted-foreground">Voir les clients inscrits</p>
            </div>
          </button>
        </div>
      </div>

      {/* Statistiques du jour, semaine, mois */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Aujourd'hui</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Commandes</span>
              <span className="font-semibold">{stats.todayOrders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Revenus</span>
              <span className="font-semibold">{stats.todayRevenue.toLocaleString()} FCFA</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Moyenne commande</span>
              <span className="font-semibold">
                {stats.todayOrders > 0 ? (stats.todayRevenue / stats.todayOrders).toFixed(0) : 0} FCFA
              </span>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Cette semaine</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Commandes</span>
              <span className="font-semibold">{stats.weekOrders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Revenus</span>
              <span className="font-semibold">{stats.weekRevenue.toLocaleString()} FCFA</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Moyenne commande</span>
              <span className="font-semibold">
                {stats.weekOrders > 0 ? (stats.weekRevenue / stats.weekOrders).toFixed(0) : 0} FCFA
              </span>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Ce mois</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Commandes</span>
              <span className="font-semibold">{stats.monthOrders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Revenus</span>
              <span className="font-semibold">{stats.monthRevenue.toLocaleString()} FCFA</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Moyenne commande</span>
              <span className="font-semibold">
                {stats.monthOrders > 0 ? (stats.monthRevenue / stats.monthOrders).toFixed(0) : 0} FCFA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Évolution des ventes (30 jours) */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Évolution des ventes (30 jours)</h3>
          <div className="h-64">
            <Line
              data={{
                labels: stats.salesData.map(item => {
                  const date = new Date(item.date);
                  return date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
                }),
                datasets: [
                  {
                    label: 'Revenus (FCFA)',
                    data: stats.salesData.map(item => item.revenue),
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                  },
                  {
                    label: 'Nombre de commandes',
                    data: stats.salesData.map(item => item.orders),
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    yAxisID: 'y1',
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                      display: true,
                      text: 'Revenus (FCFA)'
                    }
                  },
                  y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                      display: true,
                      text: 'Commandes'
                    },
                    grid: {
                      drawOnChartArea: false,
                    },
                  },
                },
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: 'Évolution des ventes et commandes',
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Répartition par catégories */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Répartition par catégories</h3>
          <div className="h-64">
            <Doughnut
              data={{
                labels: stats.categoryData.map(item => item.category),
                datasets: [{
                  data: stats.categoryData.map(item => item.revenue),
                  backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 205, 86, 0.8)',
                  ],
                  borderWidth: 2,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right' as const,
                  },
                  title: {
                    display: true,
                    text: 'Répartition des revenus par catégorie',
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value.toLocaleString()} FCFA (${percentage}%)`;
                      }
                    }
                  }
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Graphiques supplémentaires */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Répartition par taille */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Répartition par taille (Créations)</h3>
          <div className="h-64">
            <Bar
              data={{
                labels: stats.sizeData.map(item => item.size),
                datasets: [{
                  label: 'Revenus par taille',
                  data: stats.sizeData.map(item => item.revenue),
                  backgroundColor: 'rgba(153, 102, 255, 0.8)',
                  borderColor: 'rgba(153, 102, 255, 1)',
                  borderWidth: 1,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: 'Revenus par taille de création',
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Revenus (FCFA)'
                    }
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Statut des commandes */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Statut des commandes</h3>
          <div className="h-64">
            <Pie
              data={{
                labels: stats.orderStatusData.map(item => item.status),
                datasets: [{
                  data: stats.orderStatusData.map(item => item.count),
                  backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 205, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)',
                  ],
                  borderWidth: 2,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right' as const,
                  },
                  title: {
                    display: true,
                    text: 'Répartition des statuts de commandes',
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value} (${percentage}%)`;
                      }
                    }
                  }
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Top ingrédients populaires */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top fruits */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Apple className="h-5 w-5 text-orange-500" />
            <span>Top fruits populaires</span>
          </h3>
          {stats.topFruits.length > 0 ? (
            <div className="space-y-3">
              {stats.topFruits.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center w-6 h-6 bg-orange-100 text-orange-800 rounded-full text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{item.count} commandes</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
          )}
        </div>

        {/* Top sauces */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Cookie className="h-5 w-5 text-blue-500" />
            <span>Top sauces populaires</span>
          </h3>
          {stats.topSauces.length > 0 ? (
            <div className="space-y-3">
              {stats.topSauces.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{item.count} commandes</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
          )}
        </div>

        {/* Top céréales */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Wheat className="h-5 w-5 text-purple-500" />
            <span>Top céréales populaires</span>
          </h3>
          {stats.topCereales.length > 0 ? (
            <div className="space-y-3">
              {stats.topCereales.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-2 bg-purple-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center justify-center w-6 h-6 bg-purple-100 text-purple-800 rounded-full text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{item.count} commandes</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
          )}
        </div>
      </div>

      {/* Produits les plus vendus */}
      <div className="bg-card rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Produits les plus vendus</h3>
        {stats.bestSellingProducts.length > 0 ? (
          <div className="space-y-3">
            {stats.bestSellingProducts.map((item, index) => (
              <div key={item.product.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-muted-foreground">{item.totalSold} vendus</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{item.revenue.toLocaleString()} FCFA</p>
                  <p className="text-xs text-muted-foreground">Revenus</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-4">Aucune vente enregistrée</p>
        )}
      </div>

      {/* Commandes récentes */}
      <div className="bg-card rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Commandes récentes</h3>
        {stats.recentOrders.length > 0 ? (
          <div className="space-y-3">
            {stats.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p className="font-medium">Commande #{order.id.slice(-6)}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.customer?.name || 'Client anonyme'} • {new Date(order.date || order.createdAt || '').toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{order.total} FCFA</p>
                  <span className={cn(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'ready' ? 'bg-green-100 text-green-800' :
                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  )}>
                    {order.status === 'pending' ? 'En attente' :
                     order.status === 'confirmed' ? 'Confirmée' :
                     order.status === 'ready' ? 'Prête' :
                     order.status === 'delivered' ? 'Livrée' :
                     order.status === 'cancelled' ? 'Annulée' :
                     order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-4">Aucune commande récente</p>
        )}
      </div>

     
    </div>
  );

  const OrdersTab = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'ready' | 'cancelled'>('all');
    const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
    const [sortBy, setSortBy] = useState<'date' | 'total' | 'status'>('date');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Filtrage et tri avancés des commandes
    const filteredAndSortedOrders = orders
      .filter(order => {
        // Filtre recherche
        if (searchTerm && !order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !order.id.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }

        // Filtre statut
        if (statusFilter !== 'all' && order.status !== statusFilter) {
          return false;
        }

        // Filtre date
        if (dateFilter !== 'all') {
          const orderDate = new Date(order.date || order.createdAt || '');
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          switch (dateFilter) {
            case 'today': {
              if (orderDate < today) return false;
              break;
            }
            case 'week': {
              const weekAgo = new Date(today);
              weekAgo.setDate(today.getDate() - 7);
              if (orderDate < weekAgo) return false;
              break;
            }
            case 'month': {
              const monthAgo = new Date(today);
              monthAgo.setMonth(today.getMonth() - 1);
              if (orderDate < monthAgo) return false;
              break;
            }
          }
        }

        return true;
      })
      .sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortBy) {
          case 'date':
            aValue = new Date(a.date || a.createdAt || '').getTime();
            bValue = new Date(b.date || b.createdAt || '').getTime();
            break;
          case 'total':
            aValue = a.total;
            bValue = b.total;
            break;
          case 'status': {
            const statusOrder = { 'pending': 1, 'confirmed': 2, 'ready': 3, 'cancelled': 4 };
            aValue = statusOrder[a.status as keyof typeof statusOrder] || 0;
            bValue = statusOrder[b.status as keyof typeof statusOrder] || 0;
            break;
          }
          default:
            return 0;
        }

        if (sortOrder === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des commandes</h2>
          <div className="flex space-x-3">
            <button
              onClick={() => setIsOrderManagementOpen(true)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            >
              Ouvrir le gestionnaire
            </button>
          </div>
        </div>

        {/* Filtres avancés */}
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Recherche */}
            <div>
              <label className="block text-sm font-medium mb-1">Rechercher</label>
              <input
                type="text"
                placeholder="Nom client ou ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-border rounded-lg"
              />
            </div>

            {/* Statut */}
            <div>
              <label className="block text-sm font-medium mb-1">Statut</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'confirmed' | 'ready' | 'cancelled')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="all">Tous</option>
                <option value="pending">En attente</option>
                <option value="confirmed">Confirmées</option>
                <option value="ready">Prêtes</option>
                <option value="cancelled">Annulées</option>
              </select>
            </div>

            {/* Période */}
            <div>
              <label className="block text-sm font-medium mb-1">Période</label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as 'all' | 'today' | 'week' | 'month')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="all">Toutes</option>
                <option value="today">Aujourd'hui</option>
                <option value="week">Cette semaine</option>
                <option value="month">Ce mois</option>
              </select>
            </div>

            {/* Tri */}
            <div>
              <label className="block text-sm font-medium mb-1">Trier par</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'total' | 'status')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="date">Date</option>
                <option value="total">Montant</option>
                <option value="status">Statut</option>
              </select>
            </div>

            {/* Ordre de tri */}
            <div>
              <label className="block text-sm font-medium mb-1">Ordre</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="desc">Récent d'abord</option>
                <option value="asc">Ancien d'abord</option>
              </select>
            </div>
          </div>

          {/* Bouton réinitialiser */}
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateFilter('all');
                setSortBy('date');
                setSortOrder('desc');
              }}
              className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              Réinitialiser les filtres
            </button>
            <span className="text-sm text-muted-foreground">
              {filteredAndSortedOrders.length} commande{filteredAndSortedOrders.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Liste des commandes filtrées */}
        <div className="bg-card rounded-lg border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold">Commandes</h3>
          </div>
          <div className="divide-y divide-border max-h-96 overflow-y-auto">
            {filteredAndSortedOrders.map((order) => (
              <div key={order.id} className="p-4 hover:bg-muted/50">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">Commande #{order.id.slice(-6)}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.customer?.name || 'Client anonyme'} • {new Date(order.date || order.createdAt || '').toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{order.total} FCFA</p>
                    <span className={cn(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'ready' ? 'bg-green-100 text-green-800' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    )}>
                      {order.status === 'pending' ? 'En attente' :
                       order.status === 'confirmed' ? 'Confirmée' :
                       order.status === 'ready' ? 'Prête' :
                       order.status === 'cancelled' ? 'Annulée' :
                       order.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {filteredAndSortedOrders.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                Aucune commande trouvée avec ces filtres
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ProductsTab = () => {
    const [showArchived, setShowArchived] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
    const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
    const [sortBy, setSortBy] = useState<'name' | 'price' | 'category'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    // Filtrage et tri avancés
    console.log('=== DEBUG PRODUCTS TAB ===');
    console.log('allProductsForTab:', allProductsForTab);
    console.log('showArchived:', showArchived);
    console.log('searchTerm:', searchTerm);
    console.log('categoryFilter:', categoryFilter);
    console.log('availabilityFilter:', availabilityFilter);

    const filteredAndSortedProducts = allProductsForTab
      .filter(product => {
        // Filtre archivés
        if (!showArchived && product.archived) return false;

        // Filtre recherche
        if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !product.description.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }

        // Filtre catégorie
        if (categoryFilter !== 'all' && product.category !== categoryFilter) {
          return false;
        }

        // Filtre disponibilité
        if (availabilityFilter !== 'all') {
          if (availabilityFilter === 'available' && !product.available) return false;
          if (availabilityFilter === 'unavailable' && product.available) return false;
        }

        return true;
      })
      .sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortBy) {
          case 'name':
            aValue = a.name.toLowerCase();
            bValue = b.name.toLowerCase();
            break;
          case 'price':
            aValue = a.price;
            bValue = b.price;
            break;
          case 'category':
            aValue = a.category;
            bValue = b.category;
            break;
          default:
            return 0;
        }

        if (sortOrder === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });

    const displayedProducts = filteredAndSortedProducts;

    const handleToggleAvailability = (productId: string, currentStatus: boolean) => {
      try {
        // Simulation de mise à jour locale
        setAllProductsForTab(prev => prev.map(product =>
          product.id === productId ? { ...product, available: !currentStatus } : product
        ));
        setProducts(prev => prev.map(product =>
          product.id === productId ? { ...product, available: !currentStatus } : product
        ));
        displaySuccessToast(`Produit ${!currentStatus ? 'activé' : 'désactivé'}`);
      } catch (error) {
        console.error('Erreur lors de la mise à jour:', error);
      }
    };

    const handleToggleArchive = (productId: string, currentStatus: boolean) => {
      try {
        // Simulation de mise à jour locale
        setAllProductsForTab(prev => prev.map(product =>
          product.id === productId ? { ...product, archived: !currentStatus } : product
        ));
        setProducts(prev => prev.filter(product => product.id !== productId || !currentStatus));
        displaySuccessToast(`Produit ${!currentStatus ? 'archivé' : 'désarchivé'}`);
      } catch (error) {
        console.error('Erreur lors de l\'archivage:', error);
      }
    };

    const handleEditProduct = (product: Product) => {
      setEditingProduct(product);
      setEditImageUploadMode('dropdown'); // Reset to dropdown mode
      setEditUploadedImageFile(null); // Reset uploaded file
    };

    const handleSaveProduct = async (updatedProduct: Product) => {
      try {
        const formData = new FormData();

        // Ajouter les données du produit
        formData.append('name', updatedProduct.name);
        formData.append('description', updatedProduct.description);
        formData.append('price', updatedProduct.price.toString());
        formData.append('category', updatedProduct.category);
        formData.append('available', updatedProduct.available.toString());

        // Ajouter l'image si elle existe
        if (editImageUploadMode === 'upload' && editUploadedImageFile) {
          formData.append('image', editUploadedImageFile);
        } else if (updatedProduct.image && updatedProduct.image !== '') {
          // Si c'est une image existante, on peut l'ajouter comme URL
          formData.append('imageUrl', updatedProduct.image);
        }

        // Simulation de mise à jour locale (pas d'API)
        // Mettre à jour l'état local avec le produit mis à jour
        setAllProductsForTab(prev => prev.map(product =>
          product.id === updatedProduct.id ? updatedProduct : product
        ));
        setProducts(prev => prev.map(product =>
          product.id === updatedProduct.id ? updatedProduct : product
        ));

        setEditingProduct(null);
        setEditUploadedImageFile(null);
        setEditImageUploadMode('dropdown');
        displaySuccessToast(`Produit "${updatedProduct.name}" modifié avec succès`);
      } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
        displaySuccessToast('Erreur lors de la modification du produit. Veuillez réessayer.');
      }
    };

    return (
      <div className="space-y-6">
        {/* Statistiques produits */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-primary">{allProductsForTab.length}</div>
            <div className="text-sm text-muted-foreground">Total produits</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-green-600">{allProductsForTab.filter(p => !p.archived).length}</div>
            <div className="text-sm text-muted-foreground">Produits actifs</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-orange-600">{allProductsForTab.filter(p => p.archived).length}</div>
            <div className="text-sm text-muted-foreground">Archivés</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-blue-600">{productCategories.filter(cat => cat.active).length}</div>
            <div className="text-sm text-muted-foreground">Catégorie{productCategories.filter(cat => cat.active).length !== 1 ? 's' : ''}</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-lg font-bold text-purple-600 truncate">
              {stats.bestSellingProducts.length > 0 ? stats.bestSellingProducts[0].product.name : 'Aucun'}
            </div>
            <div className="text-sm text-muted-foreground">Produit le plus commandé</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Gestion des produits</h2>
            <div className="flex space-x-3">
              <button
                onClick={() => setAddCategoryModal(true)}
                className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter une catégorie</span>
              </button>
              <button
                onClick={() => setAddProductModal(true)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Ajouter un produit
              </button>
            </div>
          </div>

          {/* Filtres avancés */}
          <div className="bg-card rounded-lg border border-border p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Recherche */}
              <div>
                <label className="block text-sm font-medium mb-1">Rechercher</label>
                <input
                  type="text"
                  placeholder="Nom ou description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium mb-1">Catégorie</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'all' | ProductCategory)}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="all">Toutes</option>
                  {productCategories.filter(cat => cat.active).map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Disponibilité */}
              <div>
                <label className="block text-sm font-medium mb-1">Disponibilité</label>
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available' | 'unavailable')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="all">Tous</option>
                  <option value="available">Activés</option>
                  <option value="unavailable">Désactivés</option>
                </select>
              </div>

              {/* Tri */}
              <div>
                <label className="block text-sm font-medium mb-1">Trier par</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'category')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="name">Nom</option>
                  <option value="price">Prix</option>
                  <option value="category">Catégorie</option>
                </select>
              </div>

              {/* Ordre de tri */}
              <div>
                <label className="block text-sm font-medium mb-1">Ordre</label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="asc">Croissant</option>
                  <option value="desc">Décroissant</option>
                </select>
              </div>
            </div>

            {/* Boutons d'actions */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => setShowArchived(!showArchived)}
                className={cn(
                  'px-4 py-2 rounded-lg transition-colors',
                  showArchived
                    ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                )}
              >
                {showArchived ? 'Masquer archivés' : 'Voir archivés'}
              </button>

              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setCategoryFilter('all');
                    setAvailabilityFilter('all');
                    setSortBy('name');
                    setSortOrder('asc');
                  }}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Réinitialiser
                </button>
                <span className="text-sm text-muted-foreground self-center">
                  {displayedProducts.length} produit{displayedProducts.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Gestion des options de création */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-lg font-semibold mb-4">Options de création personnalisée</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tailles */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">Tailles disponibles</h4>
                <button
                  onClick={() => setAddSizeModal(true)}
                  className="bg-primary text-primary-foreground px-3 py-1 rounded-lg hover:bg-primary/90 transition-colors text-sm"
                >
                  Ajouter
                </button>
              </div>
              <div className="space-y-2">
                {creationSizes.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Aucune taille définie. Ajoutez-en une pour commencer.
                  </p>
                ) : (
                  creationSizes.map((size) => (
                    <div key={size.nom} className="flex justify-between items-center p-2 border border-border rounded">
                      <div>
                        <span className="font-medium capitalize">{size.nom}</span>
                        <span className="text-sm text-muted-foreground ml-2">
                          {size.prix} FCFA - {size.maxFruits} fruit{size.maxFruits > 1 ? 's' : ''}, {size.maxSauces} sauce{size.maxSauces > 1 ? 's' : ''}, {size.cerealesAutorise ? 'avec' : 'sans'} céréales
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleEditSize(size)}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSize(size.nom)}
                          className="p-1 text-muted-foreground hover:text-destructive"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Ingrédients */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">Ingrédients disponibles</h4>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setFruitsModal(true)}
                    className="bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600 transition-colors text-sm flex items-center space-x-1"
                  >
                    <Apple className="h-4 w-4" />
                    <span>Fruits ({creationOptions.fruits.length})</span>
                  </button>
                  <button
                    onClick={() => setSaucesModal(true)}
                    className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition-colors text-sm flex items-center space-x-1"
                  >
                    <Cookie className="h-4 w-4" />
                    <span>Sauces ({creationOptions.sauces.length})</span>
                  </button>
                  <button
                    onClick={() => setCerealesModal(true)}
                    className="bg-purple-500 text-white px-3 py-1 rounded-lg hover:bg-purple-600 transition-colors text-sm flex items-center space-x-1"
                  >
                    <Wheat className="h-4 w-4" />
                    <span>Céréales ({creationOptions.cereales.length})</span>
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {/* Fruits */}
                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <div className="flex items-center space-x-3">
                    <Apple className="h-5 w-5 text-orange-500" />
                    <div>
                      <span className="font-medium">Fruits</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {creationOptions.fruits.length} disponible{creationOptions.fruits.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setFruitsModal(true)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                      title="Gérer les fruits"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Sauces */}
                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <div className="flex items-center space-x-3">
                    <Cookie className="h-5 w-5 text-blue-500" />
                    <div>
                      <span className="font-medium">Sauces</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {creationOptions.sauces.length} disponible{creationOptions.sauces.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setSaucesModal(true)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                      title="Gérer les sauces"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Céréales */}
                <div className="flex justify-between items-center p-2 border border-border rounded">
                  <div className="flex items-center space-x-3">
                    <Wheat className="h-5 w-5 text-purple-500" />
                    <div>
                      <span className="font-medium">Céréales</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {creationOptions.cereales.length} disponible{creationOptions.cereales.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setCerealesModal(true)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                      title="Gérer les céréales"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Liste des produits */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedProducts.map((product) => (
            <div key={product.id} className={cn(
              'bg-card rounded-lg border border-border p-4 relative',
              product.archived && 'opacity-60 border-orange-200'
            )}>
              {product.archived && (
                <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                  Archivé
                </div>
              )}

              {product.image && (
                <img src={product.image} alt={product.name} className="w-full h-32 object-cover rounded-lg mb-3" />
              )}

              <h3 className="font-semibold">{product.name}</h3>
              <p className="text-sm text-muted-foreground mb-1">{product.description}</p>
              <p className="text-xs text-muted-foreground mb-2">
                Catégorie: {productCategories.find(cat => cat.id === product.category)?.name || product.category}
              </p>

              {/* Afficher les ingrédients pour les produits de création */}
              {product.category === 'creation' && (
                <div className="mb-2 text-xs text-muted-foreground">
                  <div className="grid grid-cols-3 gap-1">
                    <div>Fruits: {creationOptions.fruits.length}</div>
                    <div>Sauces: {creationOptions.sauces.length}</div>
                    <div>Céréales: {creationOptions.cereales.length}</div>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mb-3">
                <span className="font-bold text-primary">{product.price} FCFA</span>
                <span className={cn(
                  'px-2 py-1 rounded-full text-xs font-medium',
                  product.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                )}>
                  {product.available ? 'Activé' : 'Désactivé'}
                </span>
              </div>

              {/* Promotions */}
              {product.promotion?.active && (
                <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="text-xs text-yellow-800">
                    Promotion: {product.promotion.discountType === 'percentage'
                      ? `-${product.promotion.discountValue}%`
                      : `-${product.promotion.discountValue} FCFA`
                    }
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleEditProduct(product)}
                  className="flex-1 bg-blue-100 text-blue-800 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors"
                >
                  Modifier
                </button>

                <button
                  onClick={() => handleToggleArchive(product.id, product.archived || false)}
                  className={cn(
                    'flex-1 px-3 py-1 rounded text-xs transition-colors',
                    product.archived
                      ? 'bg-green-100 text-green-800 hover:bg-green-200'
                      : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                  )}
                >
                  {product.archived ? 'Désarchiver' : 'Archiver'}
                </button>

                <button
                  onClick={() => handleDeleteProduct(product)}
                  className="flex-1 bg-red-100 text-red-800 px-3 py-1 rounded text-xs hover:bg-red-200 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal d'édition */}
        {editingProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-card rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Modifier le produit</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg h-20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Prix (FCFA)</label>
                    <input
                      type="number"
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({...editingProduct, price: parseInt(e.target.value)})}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Catégorie</label>
                    <select
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value as ProductCategory})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="">Choisir une catégorie...</option>
                      {productCategories.filter(cat => cat.active).map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Section Image */}
                <div>
                  <label className="block text-sm font-medium mb-2">Image du produit</label>

                  {/* Choix du mode d'upload */}
                  <div className="flex space-x-4 mb-3">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="editImageMode"
                        checked={editImageUploadMode === 'dropdown'}
                        onChange={() => setEditImageUploadMode('dropdown')}
                      />
                      <span className="text-sm">Sélectionner une image existante</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="editImageMode"
                        checked={editImageUploadMode === 'upload'}
                        onChange={() => setEditImageUploadMode('upload')}
                      />
                      <span className="text-sm">Télécharger une nouvelle image</span>
                    </label>
                  </div>

                  {/* Dropdown pour images existantes */}
                  {editImageUploadMode === 'dropdown' && (
                    <select
                      value={editingProduct.image || ''}
                      onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="">Choisir une image...</option>
                      {availableImages.map((img) => (
                        <option key={img.value} value={img.value}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Upload d'image */}
                  {editImageUploadMode === 'upload' && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setEditUploadedImageFile(file);
                            const previewUrl = URL.createObjectURL(file);
                            setEditingProduct({...editingProduct, image: previewUrl});
                          }
                        }}
                        className="w-full p-2 border border-border rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                      />
                      {editUploadedImageFile && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Fichier sélectionné: {editUploadedImageFile.name}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Preview de l'image */}
                  {editingProduct.image && (
                    <div className="mt-3">
                      <p className="text-sm font-medium mb-2">Aperçu:</p>
                      <img
                        src={editingProduct.image}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-lg border border-border"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={editingProduct.available}
                      onChange={(e) => setEditingProduct({...editingProduct, available: e.target.checked})}
                    />
                    <span className="text-sm">Activé</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setEditImageUploadMode('dropdown');
                    setEditUploadedImageFile(null);
                  }}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={() => handleSaveProduct(editingProduct)}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const UsersTab = () => {
    const [allUsers, setAllUsers] = useState<UserType[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
    const [sortBy, setSortBy] = useState<'name' | 'email' | 'orders' | 'date'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
    const [userOrdersModal, setUserOrdersModal] = useState(false);

    useEffect(() => {
      loadAllUsers();
    }, []);

    const loadAllUsers = () => {
      try {
        // Simulation de chargement local - utiliser les données mock existantes
        const regularUsers = users.filter(user => user.role !== 'admin');
        setAllUsers(regularUsers);
      } catch (error) {
        console.error('Erreur lors du chargement des utilisateurs:', error);
      }
    };

    // Filtrage et tri avancés
    const filteredAndSortedUsers = allUsers
      .filter(user => {
        // Filtre recherche
        if (searchTerm && !user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !user.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !user.phone.includes(searchTerm)) {
          return false;
        }

        // Filtre statut
        if (statusFilter !== 'all') {
          if (statusFilter === 'active' && user.blocked) return false;
          if (statusFilter === 'blocked' && !user.blocked) return false;
        }

        return true;
      })
      .sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortBy) {
          case 'name':
            aValue = a.name.toLowerCase();
            bValue = b.name.toLowerCase();
            break;
          case 'email':
            aValue = a.email.toLowerCase();
            bValue = b.email.toLowerCase();
            break;
          case 'orders':
            aValue = a.orders?.length || 0;
            bValue = b.orders?.length || 0;
            break;
          case 'date':
            aValue = new Date(a.createdAt || '').getTime();
            bValue = new Date(b.createdAt || '').getTime();
            break;
          default:
            return 0;
        }

        if (sortOrder === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });

    const handleToggleBlock = (userId: string, currentStatus: boolean) => {
      try {
        // Simulation de mise à jour locale
        setAllUsers(prev => prev.map(user =>
          user.id === userId ? { ...user, blocked: !currentStatus } : user
        ));
        setUsers(prev => prev.map(user =>
          user.id === userId ? { ...user, blocked: !currentStatus } : user
        ));
        displaySuccessToast(`Utilisateur ${!currentStatus ? 'bloqué' : 'débloqué'}`);
      } catch (error) {
        console.error('Erreur lors de la mise à jour:', error);
      }
    };

    const activeUsers = filteredAndSortedUsers.filter(user => !user.blocked);
    const blockedUsers = filteredAndSortedUsers.filter(user => user.blocked);

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des utilisateurs</h2>
          <div className="text-sm text-muted-foreground">
            {filteredAndSortedUsers.length} utilisateur{filteredAndSortedUsers.length !== 1 ? 's' : ''} • {activeUsers.length} actifs • {blockedUsers.length} bloqués
          </div>
        </div>

        {/* Filtres avancés */}
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Recherche */}
            <div>
              <label className="block text-sm font-medium mb-1">Rechercher</label>
              <input
                type="text"
                placeholder="Nom, email ou téléphone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-border rounded-lg"
              />
            </div>

            {/* Statut */}
            <div>
              <label className="block text-sm font-medium mb-1">Statut</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'blocked')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="all">Tous</option>
                <option value="active">Actifs</option>
                <option value="blocked">Bloqués</option>
              </select>
            </div>

            {/* Tri */}
            <div>
              <label className="block text-sm font-medium mb-1">Trier par</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'email' | 'orders' | 'date')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="name">Nom</option>
                <option value="email">Email</option>
                <option value="orders">Commandes</option>
                <option value="date">Date d'inscription</option>
              </select>
            </div>

            {/* Ordre de tri */}
            <div>
              <label className="block text-sm font-medium mb-1">Ordre</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="asc">Croissant</option>
                <option value="desc">Décroissant</option>
              </select>
            </div>
          </div>

          {/* Bouton réinitialiser */}
          <div className="flex justify-end mt-4">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setSortBy('name');
                setSortOrder('asc');
              }}
              className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              Réinitialiser les filtres
            </button>
          </div>
        </div>

        {/* Statistiques utilisateurs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-green-600">{activeUsers.length}</div>
            <div className="text-sm text-muted-foreground">Utilisateurs actifs</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-red-600">{blockedUsers.length}</div>
            <div className="text-sm text-muted-foreground">Utilisateurs bloqués</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-blue-600">
              {allUsers.reduce((sum, user) => sum + (user.orders?.length || 0), 0)}
            </div>
            <div className="text-sm text-muted-foreground">Total commandes</div>
          </div>
        </div>

        {/* Utilisateurs actifs */}
        <div className="bg-card rounded-lg border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-green-700">Utilisateurs actifs</h3>
          </div>
          <div className="divide-y divide-border">
            {activeUsers.map((user) => (
              <div key={user.id} className="p-4 hover:bg-muted/50">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-sm text-muted-foreground">{user.phone}</p>
                  </div>
                  <div className="text-right flex items-center space-x-3">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {user.orders?.length || 0} commande{user.orders?.length !== 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Inscrit le {new Date(user.createdAt || '').toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setUserOrdersModal(true);
                        }}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors"
                      >
                        Voir commandes
                      </button>
                      <button
                        onClick={() => handleToggleBlock(user.id, user.blocked || false)}
                        className="bg-red-100 text-red-800 px-3 py-1 rounded text-xs hover:bg-red-200 transition-colors"
                      >
                        Bloquer
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user)}
                        className="bg-gray-100 text-gray-800 px-3 py-1 rounded text-xs hover:bg-gray-200 transition-colors"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Utilisateurs bloqués */}
        {blockedUsers.length > 0 && (
          <div className="bg-card rounded-lg border border-red-200">
            <div className="p-6 border-b border-red-200">
              <h3 className="text-lg font-semibold text-red-700">Utilisateurs bloqués</h3>
            </div>
            <div className="divide-y divide-red-100">
              {blockedUsers.map((user) => (
                <div key={user.id} className="p-4 hover:bg-red-50/50 opacity-75">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <p className="text-sm text-muted-foreground">{user.phone}</p>
                    </div>
                    <div className="text-right flex items-center space-x-3">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {user.orders?.length || 0} commande{user.orders?.length !== 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Inscrit le {new Date(user.createdAt || '').toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleToggleBlock(user.id, user.blocked || false)}
                          className="bg-green-100 text-green-800 px-3 py-1 rounded text-xs hover:bg-green-200 transition-colors"
                        >
                          Débloquer
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="bg-gray-100 text-gray-800 px-3 py-1 rounded text-xs hover:bg-gray-200 transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal Commandes Utilisateur */}
        {userOrdersModal && selectedUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden border border-border">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border">
                <h2 className="text-2xl font-bold">Commandes de {selectedUser.name}</h2>
                <button
                  onClick={() => {
                    setUserOrdersModal(false);
                    setSelectedUser(null);
                  }}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* User Info */}
                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <h3 className="font-semibold mb-2">Informations utilisateur</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p><strong>Nom:</strong> {selectedUser.name}</p>
                      <p><strong>Email:</strong> {selectedUser.email}</p>
                    </div>
                    <div>
                      <p><strong>Téléphone:</strong> {selectedUser.phone}</p>
                      <p><strong>Adresse:</strong> {selectedUser.address}</p>
                    </div>
                  </div>
                </div>

                {/* Orders List */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Historique des commandes</h3>
                  {orders.filter(order => order.customer?.id === selectedUser.id).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Aucune commande trouvée pour cet utilisateur</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders
                        .filter(order => order.customer?.id === selectedUser.id)
                        .sort((a, b) => new Date(b.date || b.createdAt || '').getTime() - new Date(a.date || a.createdAt || '').getTime())
                        .map((order) => (
                        <div key={order.id} className="bg-card rounded-lg p-4 border border-border">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold">Commande #{order.id.slice(-6)}</h4>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.date || order.createdAt || '').toLocaleDateString('fr-FR')} à {new Date(order.date || order.createdAt || '').toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <div className="mt-2 space-y-1">
                                {order.items.map((item, index) => (
                                  <p key={index} className="text-sm">
                                    • {item.name} x{item.quantity} - {item.price * item.quantity} FCFA
                                  </p>
                                ))}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-primary">{order.total} FCFA</p>
                              <span className={cn(
                                'px-2 py-1 rounded-full text-xs font-medium mt-2 inline-block',
                                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                                order.status === 'ready' ? 'bg-green-100 text-green-800' :
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                              )}>
                                {order.status === 'pending' ? 'En attente' :
                                 order.status === 'confirmed' ? 'Confirmée' :
                                 order.status === 'ready' ? 'Prête' :
                                 order.status === 'delivered' ? 'Livrée' :
                                 order.status === 'cancelled' ? 'Annulée' :
                                 order.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const DeliveryTab = () => {
    const [activeSubTab, setActiveSubTab] = useState<'zones' | 'persons'>('zones');

    // États pour les filtres des livreurs
    const [deliveryPersonFilters, setDeliveryPersonFilters] = useState({
      search: '',
      status: 'all' as 'all' | 'active' | 'inactive',
      vehicle: 'all' as 'all' | 'Moto' | 'Voiture' | 'Vélo',
      zone: 'all' as string
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion de la livraison</h2>
        </div>

        {/* Sous-onglets */}
        <Tabs value={activeSubTab} onValueChange={(value) => setActiveSubTab(value as 'zones' | 'persons')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="zones" className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>Zones de livraison</span>
            </TabsTrigger>
            <TabsTrigger value="persons" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Livreurs</span>
            </TabsTrigger>
          </TabsList>

          {/* Zones de livraison */}
          <TabsContent value="zones" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Zones de livraison</h3>
              <button
                onClick={() => setAddZoneModal(true)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter une zone</span>
            </button>
            </div>

            <div className="grid gap-4">
              {deliveryZones.map((zone) => (
                <Card key={zone.id} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold">{zone.name}</h4>
                          <Badge variant={zone.active ? "default" : "secondary"}>
                            {zone.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Quartiers:</span>
                            <p className="font-medium">{zone.areas.join(', ')}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Frais de livraison:</span>
                            <p className="font-medium">{zone.deliveryFee} FCFA</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Temps estimé:</span>
                            <p className="font-medium">{zone.estimatedTime}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditZone(zone)}
                          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleToggleZoneStatus(zone.id, zone.active)}
                          className={cn(
                            'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                            zone.active
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          )}
                        >
                          {zone.active ? 'Activée' : 'Désactivée'}
                        </button>
                        <button
                          onClick={() => handleDeleteZone(zone.id)}
                          className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Livreurs */}
          <TabsContent value="persons" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Livreurs</h3>
              <button
                onClick={() => setAddDeliveryPersonModal(true)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter un livreur</span>
              </button>
            </div>

            {/* Filtres */}
            <div className="bg-card rounded-lg border border-border p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Rechercher</label>
                  <input
                    type="text"
                    placeholder="Nom ou téléphone..."
                    value={deliveryPersonFilters.search}
                    onChange={(e) => setDeliveryPersonFilters({...deliveryPersonFilters, search: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Statut</label>
                  <select
                    value={deliveryPersonFilters.status}
                    onChange={(e) => setDeliveryPersonFilters({...deliveryPersonFilters, status: e.target.value as 'all' | 'active' | 'inactive'})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="all">Tous</option>
                    <option value="active">Actifs</option>
                    <option value="inactive">Inactifs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Véhicule</label>
                  <select
                    value={deliveryPersonFilters.vehicle}
                    onChange={(e) => setDeliveryPersonFilters({...deliveryPersonFilters, vehicle: e.target.value as 'all' | 'Moto' | 'Voiture' | 'Vélo'})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="all">Tous</option>
                    <option value="Moto">Moto</option>
                    <option value="Voiture">Voiture</option>
                    <option value="Vélo">Vélo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Zone</label>
                  <select
                    value={deliveryPersonFilters.zone}
                    onChange={(e) => setDeliveryPersonFilters({...deliveryPersonFilters, zone: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="all">Toutes les zones</option>
                    {deliveryZones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {deliveryPersons
                .filter((person) => {
                  // Filtre recherche
                  if (deliveryPersonFilters.search &&
                      !person.name.toLowerCase().includes(deliveryPersonFilters.search.toLowerCase()) &&
                      !person.phone.includes(deliveryPersonFilters.search)) {
                    return false;
                  }

                  // Filtre statut
                  if (deliveryPersonFilters.status !== 'all') {
                    if (deliveryPersonFilters.status === 'active' && !person.active) return false;
                    if (deliveryPersonFilters.status === 'inactive' && person.active) return false;
                  }

                  // Filtre véhicule
                  if (deliveryPersonFilters.vehicle !== 'all' && person.vehicle !== deliveryPersonFilters.vehicle) {
                    return false;
                  }

                  // Filtre zone
                  if (deliveryPersonFilters.zone !== 'all' && !person.zones.includes(deliveryPersonFilters.zone)) {
                    return false;
                  }

                  return true;
                })
                .map((person) => (
                <Card key={person.id} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold">{person.name}</h4>
                          <Badge variant={person.active ? "default" : "secondary"}>
                            {person.active ? 'Actif' : 'Inactif'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Téléphone:</span>
                            <p className="font-medium">{person.phone}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Véhicule:</span>
                            <p className="font-medium">{person.vehicle}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Évaluation:</span>
                            <p className="font-medium">{person.rating ? `${person.rating}/5` : 'N/A'}</p>
                          </div>
                        </div>
                        <div className="mt-2 text-sm">
                          <span className="text-muted-foreground">Zones:</span>
                          <p className="font-medium">
                            {person.zones.map(zoneId => {
                              const zone = deliveryZones.find(z => z.id === zoneId);
                              return zone ? zone.name : zoneId;
                            }).join(', ')}
                          </p>
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {person.totalDeliveries} livraisons • Membre depuis {new Date(person.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditDeliveryPerson(person)}
                          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleToggleDeliveryPersonStatus(person.id, person.active)}
                          className={cn(
                            'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                            person.active
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          )}
                        >
                          {person.active ? 'Activé' : 'Désactivé'}
                        </button>
                        <button
                          onClick={() => handleDeleteDeliveryPerson(person.id)}
                          className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  const PromotionsTab = () => {
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [typeFilter, setTypeFilter] = useState<'all' | 'product' | 'category' | 'global'>('all');
    const [addPromotionModal, setAddPromotionModal] = useState(false);
    const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
    const [newPromotion, setNewPromotion] = useState<Partial<Promotion>>({
      name: '',
      description: '',
      type: 'product',
      discountType: 'percentage',
      discountValue: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 jours
      active: true,
      usageLimit: undefined,
      minimumOrder: undefined
    });

    useEffect(() => {
      loadPromotions();
    }, []);

    const loadPromotions = () => {
      try {
        setLoading(true);
        // Simulation de chargement local - utiliser des données mock vides pour l'instant
        setPromotions([]);
      } catch (error) {
        console.error('Erreur lors du chargement des promotions:', error);
      } finally {
        setLoading(false);
      }
    };

    const filteredAndSortedPromotions = promotions
      .filter(promotion => {
        // Filtre recherche
        if (searchTerm && !promotion.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !promotion.description.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }

        // Filtre statut
        if (statusFilter !== 'all') {
          if (statusFilter === 'active' && !promotion.active) return false;
          if (statusFilter === 'inactive' && promotion.active) return false;
        }

        // Filtre type
        if (typeFilter !== 'all' && promotion.type !== typeFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

    const handleAddPromotion = () => {
      if (!newPromotion.name || !newPromotion.description || newPromotion.discountValue === undefined) {
        alert('Veuillez remplir tous les champs obligatoires');
        return;
      }

      try {
        const promotionToCreate: Promotion = {
          id: Date.now().toString(),
          name: newPromotion.name,
          description: newPromotion.description,
          type: newPromotion.type || 'product',
          targetId: newPromotion.targetId,
          discountType: newPromotion.discountType || 'percentage',
          discountValue: newPromotion.discountValue,
          startDate: newPromotion.startDate || new Date().toISOString().split('T')[0],
          endDate: newPromotion.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          active: newPromotion.active ?? true,
          usageLimit: newPromotion.usageLimit,
          usageCount: 0,
          minimumOrder: newPromotion.minimumOrder
        };

        // Simulation d'ajout local
        setPromotions(prev => [...prev, promotionToCreate]);

        setNewPromotion({
          name: '',
          description: '',
          type: 'product',
          discountType: 'percentage',
          discountValue: 0,
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          active: true,
          usageLimit: undefined,
          minimumOrder: undefined
        });
        setAddPromotionModal(false);
        displaySuccessToast(`Promotion "${promotionToCreate.name}" créée avec succès`);
      } catch (error) {
        console.error('Erreur lors de la création de la promotion:', error);
      }
    };

    const handleEditPromotion = (promotion: Promotion) => {
      setEditingPromotion(promotion);
    };

    const handleSavePromotion = () => {
      if (!editingPromotion) return;

      try {
        // Simulation de mise à jour locale
        setPromotions(prev => prev.map(promotion =>
          promotion.id === editingPromotion.id ? editingPromotion : promotion
        ));
        setEditingPromotion(null);
        displaySuccessToast(`Promotion "${editingPromotion.name}" modifiée avec succès`);
      } catch (error) {
        console.error('Erreur lors de la modification de la promotion:', error);
      }
    };

    const handleDeletePromotion = (promotionId: string, promotionName: string) => {
      if (!confirm(`Êtes-vous sûr de vouloir supprimer la promotion "${promotionName}" ?`)) return;

      try {
        // Simulation de suppression locale
        setPromotions(prev => prev.filter(promotion => promotion.id !== promotionId));
        displaySuccessToast(`Promotion "${promotionName}" supprimée avec succès`);
      } catch (error) {
        console.error('Erreur lors de la suppression de la promotion:', error);
      }
    };

    const handleTogglePromotionStatus = (promotionId: string, currentStatus: boolean) => {
      try {
        // Simulation de mise à jour locale
        setPromotions(prev => prev.map(promotion =>
          promotion.id === promotionId ? { ...promotion, active: !currentStatus } : promotion
        ));
        displaySuccessToast(`Promotion ${!currentStatus ? 'activée' : 'désactivée'}`);
      } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
      }
    };

    const getPromotionStatus = (promotion: Promotion) => {
      const now = new Date();
      const startDate = new Date(promotion.startDate);
      const endDate = new Date(promotion.endDate);

      if (!promotion.active) return { status: 'inactive', label: 'Inactive', color: 'bg-gray-100 text-gray-800' };
      if (now < startDate) return { status: 'scheduled', label: 'Programmée', color: 'bg-blue-100 text-blue-800' };
      if (now > endDate) return { status: 'expired', label: 'Expirée', color: 'bg-red-100 text-red-800' };
      return { status: 'active', label: 'Active', color: 'bg-green-100 text-green-800' };
    };

    const getTargetName = (promotion: Promotion) => {
      if (promotion.type === 'global') return 'Tous les produits';
      if (promotion.type === 'category') {
        const category = productCategories.find(cat => cat.id === promotion.targetId);
        return category ? category.name : 'Catégorie inconnue';
      }
      if (promotion.type === 'product') {
        const product = allProductsForTab.find(p => p.id === promotion.targetId);
        return product ? product.name : 'Produit inconnu';
      }
      return 'Cible inconnue';
    };

    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Statistiques des promotions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-blue-600">{promotions.length}</div>
            <div className="text-sm text-muted-foreground">Total promotions</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-green-600">{promotions.filter(p => p.active).length}</div>
            <div className="text-sm text-muted-foreground">Promotions actives</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-orange-600">{promotions.filter(p => p.usageLimit && p.usageCount && p.usageCount >= p.usageLimit).length}</div>
            <div className="text-sm text-muted-foreground">Épuisées</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-purple-600">
              {promotions.reduce((sum, p) => sum + (p.usageCount || 0), 0)}
            </div>
            <div className="text-sm text-muted-foreground">Utilisations totales</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Promotions et Codes de Réduction</h2>
            <button
              onClick={() => setAddPromotionModal(true)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Ajouter une promotion</span>
            </button>
          </div>

          {/* Filtres avancés */}
          <div className="bg-card rounded-lg border border-border p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Recherche */}
              <div>
                <label className="block text-sm font-medium mb-1">Rechercher</label>
                <input
                  type="text"
                  placeholder="Nom ou description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              {/* Statut */}
              <div>
                <label className="block text-sm font-medium mb-1">Statut</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Actives</option>
                  <option value="inactive">Inactives</option>
                </select>
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as 'all' | 'product' | 'category' | 'global')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="all">Tous les types</option>
                  <option value="product">Produit spécifique</option>
                  <option value="category">Catégorie</option>
                  <option value="global">Globale</option>
                </select>
              </div>
            </div>

            {/* Bouton réinitialiser */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setTypeFilter('all');
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Réinitialiser les filtres
              </button>
              <span className="text-sm text-muted-foreground">
                {filteredAndSortedPromotions.length} promotion{filteredAndSortedPromotions.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Liste des promotions */}
          <div className="bg-card rounded-lg border border-border">
            <div className="p-6 border-b border-border">
              <h3 className="text-lg font-semibold">Promotions</h3>
            </div>
            <div className="divide-y divide-border max-h-96 overflow-y-auto">
              {filteredAndSortedPromotions.map((promotion) => {
                const statusInfo = getPromotionStatus(promotion);
                return (
                  <div key={promotion.id} className="p-4 hover:bg-muted/50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-semibold">{promotion.name}</h4>
                          <span className={cn('px-2 py-1 rounded-full text-xs font-medium', statusInfo.color)}>
                            {statusInfo.label}
                          </span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium capitalize">
                            {promotion.type}
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground mb-2">{promotion.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Cible:</span>
                            <p>{getTargetName(promotion)}</p>
                          </div>
                          <div>
                            <span className="font-medium">Réduction:</span>
                            <p>
                              {promotion.discountType === 'percentage'
                                ? `${promotion.discountValue}%`
                                : `${promotion.discountValue} FCFA`
                              }
                            </p>
                          </div>
                          <div>
                            <span className="font-medium">Période:</span>
                            <p>
                              {new Date(promotion.startDate).toLocaleDateString('fr-FR')} - {new Date(promotion.endDate).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div>
                            <span className="font-medium">Utilisation:</span>
                            <p>
                              {promotion.usageCount || 0}
                              {promotion.usageLimit ? `/${promotion.usageLimit}` : ''}
                            </p>
                          </div>
                        </div>

                        {/* Affichage du code promo si présent */}
                        {promotion.code && (
                          <div className="mt-2">
                            <span className="text-sm font-medium text-muted-foreground">Code promo: </span>
                            <span className="font-mono font-medium text-primary bg-primary/10 px-2 py-1 rounded text-xs">
                              {promotion.code}
                            </span>
                          </div>
                        )}

                        {promotion.minimumOrder && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <span className="font-medium">Commande minimum:</span> {promotion.minimumOrder} FCFA
                          </div>
                        )}
                      </div>

                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => handleEditPromotion(promotion)}
                          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleTogglePromotionStatus(promotion.id, promotion.active)}
                          className={cn(
                            'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                            promotion.active
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          )}
                        >
                          {promotion.active ? 'Activée' : 'Désactivée'}
                        </button>
                        <button
                          onClick={() => handleDeletePromotion(promotion.id, promotion.name)}
                          className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredAndSortedPromotions.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune promotion trouvée avec ces filtres</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Ajouter Promotion */}
        {addPromotionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-card rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Ajouter une promotion</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom de la promotion *</label>
                  <input
                    type="text"
                    value={newPromotion.name}
                    onChange={(e) => setNewPromotion({...newPromotion, name: e.target.value})}
                    placeholder="ex: Soldes d'été"
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description *</label>
                  <textarea
                    value={newPromotion.description}
                    onChange={(e) => setNewPromotion({...newPromotion, description: e.target.value})}
                    placeholder="Décrivez la promotion..."
                    className="w-full p-2 border border-border rounded-lg h-20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Type de promotion *</label>
                    <select
                      value={newPromotion.type}
                      onChange={(e) => setNewPromotion({...newPromotion, type: e.target.value as 'product' | 'category' | 'global', targetId: undefined})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="product">Produit spécifique</option>
                      <option value="category">Catégorie entière</option>
                      <option value="global">Tous les produits</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Type de réduction *</label>
                    <select
                      value={newPromotion.discountType}
                      onChange={(e) => setNewPromotion({...newPromotion, discountType: e.target.value as 'percentage' | 'fixed'})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="percentage">Pourcentage (%)</option>
                      <option value="fixed">Montant fixe (FCFA)</option>
                    </select>
                  </div>
                </div>

                {/* Sélection de la cible */}
                {newPromotion.type === 'product' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Produit cible *</label>
                    <select
                      value={newPromotion.targetId || ''}
                      onChange={(e) => setNewPromotion({...newPromotion, targetId: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="">Choisir un produit...</option>
                      {allProductsForTab.filter(p => !p.archived).map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} - {product.price} FCFA
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {newPromotion.type === 'category' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Catégorie cible *</label>
                    <select
                      value={newPromotion.targetId || ''}
                      onChange={(e) => setNewPromotion({...newPromotion, targetId: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="">Choisir une catégorie...</option>
                      {productCategories.filter(cat => cat.active).map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Valeur de réduction * ({newPromotion.discountType === 'percentage' ? '%' : 'FCFA'})
                    </label>
                    <input
                      type="number"
                      value={newPromotion.discountValue}
                      onChange={(e) => setNewPromotion({...newPromotion, discountValue: parseFloat(e.target.value) || 0})}
                      placeholder={newPromotion.discountType === 'percentage' ? "20" : "1000"}
                      className="w-full p-2 border border-border rounded-lg"
                      min="0"
                      max={newPromotion.discountType === 'percentage' ? 100 : undefined}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Commande minimum (optionnel)</label>
                    <input
                      type="number"
                      value={newPromotion.minimumOrder || ''}
                      onChange={(e) => setNewPromotion({...newPromotion, minimumOrder: e.target.value ? parseInt(e.target.value) : undefined})}
                      placeholder="ex: 5000"
                      className="w-full p-2 border border-border rounded-lg"
                      min="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date de début *</label>
                    <input
                      type="date"
                      value={newPromotion.startDate}
                      onChange={(e) => setNewPromotion({...newPromotion, startDate: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Date de fin *</label>
                    <input
                      type="date"
                      value={newPromotion.endDate}
                      onChange={(e) => setNewPromotion({...newPromotion, endDate: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Limite d'utilisation (optionnel)</label>
                    <input
                      type="number"
                      value={newPromotion.usageLimit || ''}
                      onChange={(e) => setNewPromotion({...newPromotion, usageLimit: e.target.value ? parseInt(e.target.value) : undefined})}
                      placeholder="ex: 100"
                      className="w-full p-2 border border-border rounded-lg"
                      min="1"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newPromotion.active}
                        onChange={(e) => setNewPromotion({...newPromotion, active: e.target.checked})}
                      />
                      <span className="text-sm">Promotion active</span>
                    </label>
                  </div>
                </div>

                {/* Code promo */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newPromotion.isCodeRequired || false}
                        onChange={(e) => setNewPromotion({...newPromotion, isCodeRequired: e.target.checked, code: e.target.checked ? newPromotion.code : undefined})}
                      />
                      <span className="text-sm font-medium">Code promo requis</span>
                    </label>
                  </div>

                  {newPromotion.isCodeRequired && (
                    <div>
                      <label className="block text-sm font-medium mb-1">Code promo *</label>
                      <input
                        type="text"
                        value={newPromotion.code || ''}
                        onChange={(e) => setNewPromotion({...newPromotion, code: e.target.value.toUpperCase()})}
                        placeholder="ex: MILNA2024"
                        className="w-full p-2 border border-border rounded-lg uppercase"
                        maxLength={20}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Le code sera automatiquement converti en majuscules
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setAddPromotionModal(false);
                    setNewPromotion({
                      name: '',
                      description: '',
                      type: 'product',
                      discountType: 'percentage',
                      discountValue: 0,
                      startDate: new Date().toISOString().split('T')[0],
                      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                      active: true,
                      usageLimit: undefined,
                      minimumOrder: undefined
                    });
                  }}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddPromotion}
                  disabled={!newPromotion.name || !newPromotion.description || newPromotion.discountValue === undefined ||
                           (newPromotion.type !== 'global' && !newPromotion.targetId)}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Créer la promotion
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Modifier Promotion */}
        {editingPromotion && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-card rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Modifier la promotion</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom de la promotion *</label>
                  <input
                    type="text"
                    value={editingPromotion.name}
                    onChange={(e) => setEditingPromotion({...editingPromotion, name: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description *</label>
                  <textarea
                    value={editingPromotion.description}
                    onChange={(e) => setEditingPromotion({...editingPromotion, description: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg h-20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Type de promotion *</label>
                    <select
                      value={editingPromotion.type}
                      onChange={(e) => setEditingPromotion({...editingPromotion, type: e.target.value as 'product' | 'category' | 'global', targetId: undefined})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="product">Produit spécifique</option>
                      <option value="category">Catégorie entière</option>
                      <option value="global">Tous les produits</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Type de réduction *</label>
                    <select
                      value={editingPromotion.discountType}
                      onChange={(e) => setEditingPromotion({...editingPromotion, discountType: e.target.value as 'percentage' | 'fixed'})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="percentage">Pourcentage (%)</option>
                      <option value="fixed">Montant fixe (FCFA)</option>
                    </select>
                  </div>
                </div>

                {/* Sélection de la cible */}
                {editingPromotion.type === 'product' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Produit cible *</label>
                    <select
                      value={editingPromotion.targetId || ''}
                      onChange={(e) => setEditingPromotion({...editingPromotion, targetId: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="">Choisir un produit...</option>
                      {allProductsForTab.filter(p => !p.archived).map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} - {product.price} FCFA
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {editingPromotion.type === 'category' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Catégorie cible *</label>
                    <select
                      value={editingPromotion.targetId || ''}
                      onChange={(e) => setEditingPromotion({...editingPromotion, targetId: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="">Choisir une catégorie...</option>
                      {productCategories.filter(cat => cat.active).map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Valeur de réduction * ({editingPromotion.discountType === 'percentage' ? '%' : 'FCFA'})
                    </label>
                    <input
                      type="number"
                      value={editingPromotion.discountValue}
                      onChange={(e) => setEditingPromotion({...editingPromotion, discountValue: parseFloat(e.target.value) || 0})}
                      className="w-full p-2 border border-border rounded-lg"
                      min="0"
                      max={editingPromotion.discountType === 'percentage' ? 100 : undefined}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Commande minimum (optionnel)</label>
                    <input
                      type="number"
                      value={editingPromotion.minimumOrder || ''}
                      onChange={(e) => setEditingPromotion({...editingPromotion, minimumOrder: e.target.value ? parseInt(e.target.value) : undefined})}
                      className="w-full p-2 border border-border rounded-lg"
                      min="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date de début *</label>
                    <input
                      type="date"
                      value={editingPromotion.startDate}
                      onChange={(e) => setEditingPromotion({...editingPromotion, startDate: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Date de fin *</label>
                    <input
                      type="date"
                      value={editingPromotion.endDate}
                      onChange={(e) => setEditingPromotion({...editingPromotion, endDate: e.target.value})}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Limite d'utilisation (optionnel)</label>
                    <input
                      type="number"
                      value={editingPromotion.usageLimit || ''}
                      onChange={(e) => setEditingPromotion({...editingPromotion, usageLimit: e.target.value ? parseInt(e.target.value) : undefined})}
                      className="w-full p-2 border border-border rounded-lg"
                      min="1"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={editingPromotion.active}
                        onChange={(e) => setEditingPromotion({...editingPromotion, active: e.target.checked})}
                      />
                      <span className="text-sm">Promotion active</span>
                    </label>
                  </div>
                </div>

                {/* Code promo */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={editingPromotion.isCodeRequired || false}
                        onChange={(e) => setEditingPromotion({...editingPromotion, isCodeRequired: e.target.checked, code: e.target.checked ? editingPromotion.code : undefined})}
                      />
                      <span className="text-sm font-medium">Code promo requis</span>
                    </label>
                  </div>

                  {editingPromotion.isCodeRequired && (
                    <div>
                      <label className="block text-sm font-medium mb-1">Code promo *</label>
                      <input
                        type="text"
                        value={editingPromotion.code || ''}
                        onChange={(e) => setEditingPromotion({...editingPromotion, code: e.target.value.toUpperCase()})}
                        className="w-full p-2 border border-border rounded-lg uppercase"
                        maxLength={20}
                      />
                    </div>
                  )}
                </div>

                {/* Statistiques d'utilisation */}
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Statistiques d'utilisation</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Utilisations:</span>
                      <p className="font-medium">{editingPromotion.usageCount || 0}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Limite:</span>
                      <p className="font-medium">{editingPromotion.usageLimit || 'Illimitée'}</p>
                    </div>
                  </div>
                  {editingPromotion.code && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <span className="text-muted-foreground text-sm">Code promo:</span>
                      <p className="font-mono font-medium text-primary">{editingPromotion.code}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setEditingPromotion(null)}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSavePromotion}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const AnalyticsTab = () => {
    // Données pour les graphiques
    const salesOverTimeData = {
      labels: stats.salesData.map(item => {
        const date = new Date(item.date);
        return date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
      }),
      datasets: [
        {
          label: 'Revenus (FCFA)',
          data: stats.salesData.map(item => item.revenue),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Nombre de commandes',
          data: stats.salesData.map(item => item.orders),
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          yAxisID: 'y1',
        },
      ],
    };

    const categoryData = {
      labels: stats.categoryData.map(item => item.category),
      datasets: [{
        data: stats.categoryData.map(item => item.revenue),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
        ],
        borderWidth: 2,
      }],
    };

    const sizeData = {
      labels: stats.sizeData.map(item => item.size),
      datasets: [{
        label: 'Revenus par taille',
        data: stats.sizeData.map(item => item.revenue),
        backgroundColor: 'rgba(153, 102, 255, 0.8)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1,
      }],
    };

    // Données pour les heures de commande
    const orderHoursData = (() => {
      const hours = Array.from({ length: 24 }, (_, i) => i);
      const hourCounts = new Array(24).fill(0);

      orders.forEach(order => {
        if (order.status !== 'cancelled') {
          const orderDate = new Date(order.date || order.createdAt || '');
          const hour = orderDate.getHours();
          hourCounts[hour]++;
        }
      });

      return {
        labels: hours.map(h => `${h}h`),
        datasets: [{
          label: 'Commandes par heure',
          data: hourCounts,
          backgroundColor: 'rgba(255, 159, 64, 0.8)',
          borderColor: 'rgba(255, 159, 64, 1)',
          borderWidth: 1,
        }],
      };
    })();

    // Données pour les clients les plus actifs
    const topCustomersData = customers
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 10)
      .map(customer => ({
        name: `${customer.firstName} ${customer.lastName}`,
        orders: customer.totalOrders,
        spent: customer.totalSpent,
      }));

    // Taux création vs classique
    const creationVsClassicData = (() => {
      let creationOrders = 0;
      let classicOrders = 0;
      let creationRevenue = 0;
      let classicRevenue = 0;

      orders.forEach(order => {
        if (order.status !== 'cancelled') {
          const hasCreation = order.items.some(item => item.product?.category === 'creation');
          if (hasCreation) {
            creationOrders++;
            creationRevenue += order.total;
          } else {
            classicOrders++;
            classicRevenue += order.total;
          }
        }
      });

      const totalOrders = creationOrders + classicOrders;
      const totalRevenue = creationRevenue + classicRevenue;

      return {
        orders: {
          creation: totalOrders > 0 ? (creationOrders / totalOrders) * 100 : 0,
          classic: totalOrders > 0 ? (classicOrders / totalOrders) * 100 : 0,
        },
        revenue: {
          creation: totalRevenue > 0 ? (creationRevenue / totalRevenue) * 100 : 0,
          classic: totalRevenue > 0 ? (classicRevenue / totalRevenue) * 100 : 0,
        },
      };
    })();

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Statistiques & Analyses</h2>
          <div className="text-sm text-muted-foreground">
            Analyses basées sur {orders.length} commandes
          </div>
        </div>

        {/* Métriques principales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="text-2xl font-bold text-blue-600">{stats.totalOrders}</div>
            <div className="text-sm text-muted-foreground">Total commandes</div>
          </div>
          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="text-2xl font-bold text-green-600">{stats.totalRevenue.toLocaleString()} FCFA</div>
            <div className="text-sm text-muted-foreground">Revenus totaux</div>
          </div>
          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="text-2xl font-bold text-purple-600">{customers.length}</div>
            <div className="text-sm text-muted-foreground">Clients actifs</div>
          </div>
          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="text-2xl font-bold text-orange-600">
              {stats.totalOrders > 0 ? (stats.totalRevenue / stats.totalOrders).toFixed(0) : 0} FCFA
            </div>
            <div className="text-sm text-muted-foreground">Panier moyen</div>
          </div>
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Évolution des ventes */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Évolution des ventes (30 jours)</h3>
            <div className="h-64">
              <Line
                data={salesOverTimeData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      type: 'linear',
                      display: true,
                      position: 'left',
                      title: {
                        display: true,
                        text: 'Revenus (FCFA)'
                      }
                    },
                    y1: {
                      type: 'linear',
                      display: true,
                      position: 'right',
                      title: {
                        display: true,
                        text: 'Commandes'
                      },
                      grid: {
                        drawOnChartArea: false,
                      },
                    },
                  },
                  plugins: {
                    legend: {
                      position: 'top' as const,
                    },
                    title: {
                      display: true,
                      text: 'Évolution des ventes et commandes',
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Répartition par catégories */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Répartition par catégories</h3>
            <div className="h-64">
              <Doughnut
                data={categoryData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right' as const,
                    },
                    title: {
                      display: true,
                      text: 'Répartition des revenus par catégorie',
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          const label = context.label || '';
                          const value = context.parsed;
                          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                          const percentage = ((value / total) * 100).toFixed(1);
                          return `${label}: ${value.toLocaleString()} FCFA (${percentage}%)`;
                        }
                      }
                    }
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Graphiques supplémentaires */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Répartition par taille */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Répartition par taille (Créations)</h3>
            <div className="h-64">
              <Bar
                data={sizeData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top' as const,
                    },
                    title: {
                      display: true,
                      text: 'Revenus par taille de création',
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Revenus (FCFA)'
                      }
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Heures de commande */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Heures de commande les plus fréquentes</h3>
            <div className="h-64">
              <Bar
                data={orderHoursData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top' as const,
                    },
                    title: {
                      display: true,
                      text: 'Répartition des commandes par heure',
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Nombre de commandes'
                      }
                    },
                    x: {
                      title: {
                        display: true,
                        text: 'Heure'
                      }
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Clients les plus actifs */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Clients les plus actifs</h3>
          {topCustomersData.length > 0 ? (
            <div className="space-y-3">
              {topCustomersData.map((customer, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-sm text-muted-foreground">{customer.orders} commandes</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">{customer.spent.toLocaleString()} FCFA</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">Aucune donnée client disponible</p>
          )}
        </div>

        {/* Taux création vs classique */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Taux de commandes par type</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Créations personnalisées</span>
                <span className="font-semibold">{creationVsClassicData.orders.creation.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full"
                  style={{ width: `${creationVsClassicData.orders.creation}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Produits classiques</span>
                <span className="font-semibold">{creationVsClassicData.orders.classic.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${creationVsClassicData.orders.classic}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Revenus par type</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Créations personnalisées</span>
                <span className="font-semibold">{creationVsClassicData.revenue.creation.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${creationVsClassicData.revenue.creation}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Produits classiques</span>
                <span className="font-semibold">{creationVsClassicData.revenue.classic.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${creationVsClassicData.revenue.classic}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Préférences des ingrédients */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top fruits */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Apple className="h-5 w-5 text-orange-500" />
              <span>Top fruits populaires</span>
            </h3>
            {stats.topFruits.length > 0 ? (
              <div className="space-y-3">
                {stats.topFruits.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center justify-center w-6 h-6 bg-orange-100 text-orange-800 rounded-full text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{item.count} commandes</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
            )}
          </div>

          {/* Top sauces */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Cookie className="h-5 w-5 text-blue-500" />
              <span>Top sauces populaires</span>
            </h3>
            {stats.topSauces.length > 0 ? (
              <div className="space-y-3">
                {stats.topSauces.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{item.count} commandes</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
            )}
          </div>

          {/* Top céréales */}
          <div className="bg-card rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Wheat className="h-5 w-5 text-purple-500" />
              <span>Top céréales populaires</span>
            </h3>
            {stats.topCereales.length > 0 ? (
              <div className="space-y-3">
                {stats.topCereales.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between p-2 bg-purple-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center justify-center w-6 h-6 bg-purple-100 text-purple-800 rounded-full text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{item.count} commandes</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const CustomersTab = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'regular' | 'new'>('all');
    const [sortBy, setSortBy] = useState<'name' | 'orders' | 'spent' | 'lastOrder'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [addCustomerModal, setAddCustomerModal] = useState(false);
    const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      address: '',
      status: 'new',
      whatsappOffersEnabled: false
    });

    // Filtrage et tri des clients
    const filteredAndSortedCustomers = customers
      .filter(customer => {
        // Filtre recherche
        if (searchTerm && !`${customer.firstName} ${customer.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) &&
            !customer.phone.includes(searchTerm)) {
          return false;
        }

        // Filtre statut
        if (statusFilter !== 'all' && customer.status !== statusFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortBy) {
          case 'name':
            aValue = `${a.firstName} ${a.lastName}`.toLowerCase();
            bValue = `${b.firstName} ${b.lastName}`.toLowerCase();
            break;
          case 'orders':
            aValue = a.totalOrders;
            bValue = b.totalOrders;
            break;
          case 'spent':
            aValue = a.totalSpent;
            bValue = b.totalSpent;
            break;
          case 'lastOrder':
            aValue = new Date(a.lastOrderDate || '').getTime();
            bValue = new Date(b.lastOrderDate || '').getTime();
            break;
          default:
            return 0;
        }

        if (sortOrder === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });

    const handleAddCustomer = async () => {
      if (!newCustomer.firstName || !newCustomer.lastName || !newCustomer.phone) {
        alert('Veuillez remplir tous les champs obligatoires');
        return;
      }

      // Vérifier si le numéro existe déjà
      if (customers.some(c => c.phone === newCustomer.phone)) {
        alert('Un client avec ce numéro de téléphone existe déjà');
        return;
      }

      const customerToAdd: Customer = {
        id: `customer-${Date.now()}`,
        firstName: newCustomer.firstName,
        lastName: newCustomer.lastName,
        phone: newCustomer.phone,
        email: newCustomer.email || '',
        address: newCustomer.address || '',
        orderHistory: [],
        purchaseFrequency: 0,
        preferences: { favoriteYogurtTypes: [] },
        status: newCustomer.status || 'new',
        whatsappOffersEnabled: newCustomer.whatsappOffersEnabled || false,
        createdAt: new Date().toISOString(),
        totalOrders: 0,
        totalSpent: 0
      };

      // Pour l'instant, on simule l'ajout (en vrai projet, utiliser l'API)
      setCustomers(prev => [...prev, customerToAdd]);

      setNewCustomer({
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        address: '',
        status: 'new',
        whatsappOffersEnabled: false
      });
      setAddCustomerModal(false);
      displaySuccessToast(`Client "${customerToAdd.firstName} ${customerToAdd.lastName}" ajouté avec succès`);
    };

    const handleSaveCustomer = async () => {
      if (!editingCustomer) return;

      // Pour l'instant, on simule la sauvegarde (en vrai projet, utiliser l'API)
      setCustomers(prev => prev.map(c => c.id === editingCustomer.id ? editingCustomer : c));

      setEditingCustomer(null);
      displaySuccessToast(`Client "${editingCustomer.firstName} ${editingCustomer.lastName}" modifié avec succès`);
    };

    const handleDeleteCustomer = async (customerId: string, customerName: string) => {
      if (!confirm(`Êtes-vous sûr de vouloir supprimer le client "${customerName}" ?`)) return;

      // Pour l'instant, on simule la suppression (en vrai projet, utiliser l'API)
      setCustomers(prev => prev.filter(c => c.id !== customerId));

      displaySuccessToast(`Client "${customerName}" supprimé avec succès`);
    };

    const handleSendWhatsAppOffer = async (customer: Customer) => {
      if (!customer.whatsappOffersEnabled) {
        alert('Ce client n\'a pas activé les offres WhatsApp');
        return;
      }

      const message = `Bonjour ${customer.firstName}, découvrez nos offres spéciales du moment ! 🍨✨`;
      const whatsappUrl = `https://wa.me/${customer.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

      window.open(whatsappUrl, '_blank');
    };

    return (
      <div className="space-y-6">
        {/* Statistiques clients */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-blue-600">{customers.length}</div>
            <div className="text-sm text-muted-foreground">Total clients</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-green-600">{customers.filter(c => c.status === 'regular').length}</div>
            <div className="text-sm text-muted-foreground">Clients réguliers</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-orange-600">{customers.filter(c => c.status === 'new').length}</div>
            <div className="text-sm text-muted-foreground">Nouveaux clients</div>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="text-2xl font-bold text-purple-600">{customers.filter(c => c.whatsappOffersEnabled).length}</div>
            <div className="text-sm text-muted-foreground">Offres WhatsApp activées</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Gestion des clients</h2>
            <button
              onClick={() => setAddCustomerModal(true)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            >
              Ajouter un client
            </button>
          </div>

          {/* Filtres avancés */}
          <div className="bg-card rounded-lg border border-border p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Recherche */}
              <div>
                <label className="block text-sm font-medium mb-1">Rechercher</label>
                <input
                  type="text"
                  placeholder="Nom ou téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              {/* Statut */}
              <div>
                <label className="block text-sm font-medium mb-1">Statut</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'regular' | 'new')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="all">Tous</option>
                  <option value="regular">Réguliers</option>
                  <option value="new">Nouveaux</option>
                </select>
              </div>

              {/* Tri */}
              <div>
                <label className="block text-sm font-medium mb-1">Trier par</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'name' | 'orders' | 'spent' | 'lastOrder')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="name">Nom</option>
                  <option value="orders">Commandes</option>
                  <option value="spent">Dépenses</option>
                  <option value="lastOrder">Dernière commande</option>
                </select>
              </div>

              {/* Ordre de tri */}
              <div>
                <label className="block text-sm font-medium mb-1">Ordre</label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="asc">Croissant</option>
                  <option value="desc">Décroissant</option>
                </select>
              </div>
            </div>

            {/* Bouton réinitialiser */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setSortBy('name');
                  setSortOrder('asc');
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Réinitialiser les filtres
              </button>
              <span className="text-sm text-muted-foreground">
                {filteredAndSortedCustomers.length} client{filteredAndSortedCustomers.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Liste des clients */}
          <div className="bg-card rounded-lg border border-border">
            <div className="p-6 border-b border-border">
              <h3 className="text-lg font-semibold">Clients</h3>
            </div>
            <div className="divide-y divide-border max-h-96 overflow-y-auto">
              {filteredAndSortedCustomers.map((customer) => (
                <div key={customer.id} className="p-4 hover:bg-muted/50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="flex items-center space-x-2">
                          <User className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium">{customer.firstName} {customer.lastName}</span>
                        </div>
                        <span className={cn(
                          'px-2 py-1 rounded-full text-xs font-medium',
                          customer.status === 'regular' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        )}>
                          {customer.status === 'regular' ? 'Régulier' : 'Nouveau'}
                        </span>
                        {customer.whatsappOffersEnabled && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            WhatsApp ✓
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Téléphone:</span>
                          <p>{customer.phone}</p>
                        </div>
                        <div>
                          <span className="font-medium">Commandes:</span>
                          <p>{customer.totalOrders} ({customer.purchaseFrequency.toFixed(1)}/jour)</p>
                        </div>
                        <div>
                          <span className="font-medium">Dépenses:</span>
                          <p>{customer.totalSpent.toLocaleString()} FCFA</p>
                        </div>
                        <div>
                          <span className="font-medium">Dernière commande:</span>
                          <p>{customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString('fr-FR') : 'Aucune'}</p>
                        </div>
                      </div>

                      {customer.preferences.favoriteYogurtTypes.length > 0 && (
                        <div className="mt-2">
                          <span className="text-sm font-medium text-muted-foreground">Préférences:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {customer.preferences.favoriteYogurtTypes.slice(0, 3).map((type, index) => (
                              <span key={index} className="px-2 py-1 bg-muted rounded text-xs">
                                {type}
                              </span>
                            ))}
                            {customer.preferences.favoriteYogurtTypes.length > 3 && (
                              <span className="px-2 py-1 bg-muted rounded text-xs">
                                +{customer.preferences.favoriteYogurtTypes.length - 3} autres
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2 ml-4">
                      {customer.whatsappOffersEnabled && (
                        <button
                          onClick={() => handleSendWhatsAppOffer(customer)}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                          title="Envoyer offre WhatsApp"
                        >
                          📱
                        </button>
                      )}
                      <button
                        onClick={() => setEditingCustomer(customer)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Modifier"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCustomer(customer.id, `${customer.firstName} ${customer.lastName}`)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredAndSortedCustomers.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  Aucun client trouvé avec ces filtres
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SettingsTab = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Paramètres</h2>

      {/* Horaires d'ouverture */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Horaires d'ouverture</h3>
        <div className="space-y-4">
          {editingHours.map((day, index) => (
            <div key={day.day} className="flex items-center space-x-4 p-4 border border-border rounded-lg">
              <div className="w-24 font-medium capitalize">
                {day.day}
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={day.closed}
                  onChange={(e) => handleClosedChange(index, e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">Fermé</span>
              </div>
              {!day.closed && (
                <>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm">Ouverture:</label>
                    <input
                      type="time"
                      value={day.open}
                      onChange={(e) => handleHourChange(index, 'open', e.target.value)}
                      className="p-2 border border-border rounded-lg"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm">Fermeture:</label>
                    <input
                      type="time"
                      value={day.close}
                      onChange={(e) => handleHourChange(index, 'close', e.target.value)}
                      className="p-2 border border-border rounded-lg"
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-6">
          <button
            onClick={handleUpdateStoreHours}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Sauvegarder les horaires
          </button>
        </div>
      </div>

      {/* Informations de l'entreprise */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Informations de l'entreprise</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nom de l'entreprise</label>
            <input
              type="text"
              defaultValue="Milna Gourmet"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input
              type="text"
              defaultValue="+241 06 61 03 04"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Adresse</label>
            <input
              type="text"
              defaultValue="Libreville, Gabon"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Logo et branding */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Logo et branding</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Logo actuel</label>
            <div className="flex items-center space-x-4">
              <img src="/src/assets/milna-logo.png" alt="Logo actuel" className="w-16 h-16 object-contain border border-border rounded" />
              <button className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors">
                Changer le logo
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slogan</label>
            <input
              type="text"
              defaultValue="Le Salon du Yaourt - Yaourts Gourmets Faits Maison"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Réseaux sociaux */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Réseaux sociaux</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Facebook</label>
            <input
              type="url"
              defaultValue="https://facebook.com/milnagourmet"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Instagram</label>
            <input
              type="url"
              defaultValue="https://instagram.com/milnagourmet"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">WhatsApp</label>
            <input
              type="url"
              defaultValue="https://wa.me/24106610304"
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors">
          Sauvegarder tous les paramètres
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">Milna Gourmet - Dashboard</h1>
              {user && (
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span className="text-sm">Connecté en tant que: <span className="font-medium text-foreground">{user.name}</span></span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-muted-foreground hover:text-destructive transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64">
            <div className="bg-card rounded-lg border border-border p-4">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'overview'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <BarChart3 className="h-5 w-5" />
                  <span>Vue d'ensemble</span>
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'orders'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span>Commandes</span>
                  {stats.pendingOrders > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 ml-auto">
                      {stats.pendingOrders}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('products')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'products'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <Package className="h-5 w-5" />
                  <span>Produits</span>
                </button>

                <button
                  onClick={() => setActiveTab('users')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'users'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <Users className="h-5 w-5" />
                  <span>Utilisateurs</span>
                </button>
     
                <button
                  onClick={() => setActiveTab('customers')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'customers'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <Users className="h-5 w-5" />
                  <span>Clients</span>
                </button>
     
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'analytics'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <BarChart3 className="h-5 w-5" />
                  <span>Statistiques</span>
                </button>

                <button
                  onClick={() => setActiveTab('delivery')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'delivery'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <MapPin className="h-5 w-5" />
                  <span>Livraison</span>
                </button>

                <button
                  onClick={() => setActiveTab('promotions')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'promotions'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <TrendingUp className="h-5 w-5" />
                  <span>Promotions</span>
                </button>

                <button
                  onClick={() => setActiveTab('settings')}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors',
                    activeTab === 'settings'
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <Settings className="h-5 w-5" />
                  <span>Paramètres</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === 'overview' && <OverviewTab />}
            {activeTab === 'orders' && <OrdersTab />}
            {activeTab === 'products' && <ProductsTab />}
            {activeTab === 'users' && <UsersTab />}
            {activeTab === 'customers' && <CustomersTab />}
            {activeTab === 'analytics' && <AnalyticsTab />}
            {activeTab === 'delivery' && <DeliveryTab />}
            {activeTab === 'promotions' && <PromotionsTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </div>
        </div>
      </div>

      {/* Order Management Modal */}
      <OrderManagement
        isOpen={isOrderManagementOpen}
        onClose={() => setIsOrderManagementOpen(false)}
      />

      {/* Add Product Modal */}
      {addProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Ajouter un nouveau produit</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom du produit *</label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  placeholder="ex: Gourmet Fraise"
                  className="w-full p-2 border border-border rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  placeholder="Décrivez le produit..."
                  className="w-full p-2 border border-border rounded-lg h-20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prix (FCFA) *</label>
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: parseInt(e.target.value) || 0})}
                    placeholder="ex: 2500"
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Catégorie *</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value as ProductCategory})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="">Choisir une catégorie...</option>
                    {productCategories.filter(cat => cat.active).map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Section Image */}
              <div>
                <label className="block text-sm font-medium mb-2">Image du produit</label>

                {/* Choix du mode d'upload */}
                <div className="flex space-x-4 mb-3">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="imageMode"
                      checked={imageUploadMode === 'dropdown'}
                      onChange={() => setImageUploadMode('dropdown')}
                    />
                    <span className="text-sm">Sélectionner une image existante</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="imageMode"
                      checked={imageUploadMode === 'upload'}
                      onChange={() => setImageUploadMode('upload')}
                    />
                    <span className="text-sm">Télécharger une nouvelle image</span>
                  </label>
                </div>

                {/* Dropdown pour images existantes */}
                {imageUploadMode === 'dropdown' && (
                  <select
                    value={newProduct.image}
                    onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="">Choisir une image...</option>
                    {availableImages.map((img) => (
                      <option key={img.value} value={img.value}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                )}

                {/* Upload d'image */}
                {imageUploadMode === 'upload' && (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="w-full p-2 border border-border rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                    />
                    {uploadedImageFile && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Fichier sélectionné: {uploadedImageFile.name}
                      </p>
                    )}
                  </div>
                )}

                {/* Preview de l'image */}
                {newProduct.image && (
                  <div className="mt-3">
                    <p className="text-sm font-medium mb-2">Aperçu:</p>
                    <img
                      src={newProduct.image}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg border border-border"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newProduct.available}
                    onChange={(e) => setNewProduct({...newProduct, available: e.target.checked})}
                  />
                  <span className="text-sm">Produit activé immédiatement</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddProductModal(false);
                  setNewProduct({
                    name: '',
                    description: '',
                    price: 0,
                    category: 'cremeux',
                    available: true,
                    image: ''
                  });
                  setUploadedImageFile(null);
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddProduct}
                disabled={!newProduct.name || !newProduct.description || !newProduct.price}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter le produit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Confirmer la suppression</h3>
            <p className="text-muted-foreground mb-6">
              Êtes-vous sûr de vouloir supprimer{' '}
              <span className="font-medium text-foreground">
                {deleteModal.item?.name}
              </span>
              {' '}?
              <br />
              <span className="text-sm text-red-600 font-medium">
                Cette action est irréversible.
              </span>
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeleteModal({ isOpen: false, type: 'product' })}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter Zone */}
      {addZoneModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter une zone de livraison</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la zone *</label>
                <input
                  type="text"
                  value={newZone.name}
                  onChange={(e) => setNewZone({...newZone, name: e.target.value})}
                  placeholder="ex: Centre-ville Dakar"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Quartiers (séparés par des virgules) *</label>
                <textarea
                  value={zoneAreasInput}
                  onChange={(e) => setZoneAreasInput(e.target.value)}
                  placeholder="ex: Plateau, Yoff, Ouakam"
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Frais de livraison (FCFA)</label>
                  <input
                    type="number"
                    value={newZone.deliveryFee}
                    onChange={(e) => setNewZone({...newZone, deliveryFee: parseInt(e.target.value) || 0})}
                    placeholder="1000"
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Temps estimé *</label>
                  <input
                    type="text"
                    value={newZone.estimatedTime}
                    onChange={(e) => setNewZone({...newZone, estimatedTime: e.target.value})}
                    placeholder="30-45 min"
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newZone.active}
                    onChange={(e) => setNewZone({...newZone, active: e.target.checked})}
                  />
                  <span className="text-sm">Zone active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddZoneModal(false);
                  setNewZone({
                    name: '',
                    areas: [],
                    deliveryFee: 0,
                    estimatedTime: '',
                    active: true
                  });
                  setZoneAreasInput('');
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddZone}
                disabled={!newZone.name || !newZone.estimatedTime}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Zone */}
      {editingZone && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier la zone</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la zone *</label>
                <input
                  type="text"
                  value={editingZone.name}
                  onChange={(e) => setEditingZone({...editingZone, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Quartiers (séparés par des virgules) *</label>
                <textarea
                  value={zoneAreasInput}
                  onChange={(e) => setZoneAreasInput(e.target.value)}
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Frais de livraison (FCFA)</label>
                  <input
                    type="number"
                    value={editingZone.deliveryFee}
                    onChange={(e) => setEditingZone({...editingZone, deliveryFee: parseInt(e.target.value) || 0})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Temps estimé *</label>
                  <input
                    type="text"
                    value={editingZone.estimatedTime}
                    onChange={(e) => setEditingZone({...editingZone, estimatedTime: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingZone.active}
                    onChange={(e) => setEditingZone({...editingZone, active: e.target.checked})}
                  />
                  <span className="text-sm">Zone active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setEditingZone(null);
                  setZoneAreasInput('');
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveZone}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter Livreur */}
      {addDeliveryPersonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter un livreur</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom complet *</label>
                <input
                  type="text"
                  value={newDeliveryPerson.name}
                  onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, name: e.target.value})}
                  placeholder="ex: Mamadou Diallo"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Téléphone *</label>
                  <input
                    type="text"
                    value={newDeliveryPerson.phone}
                    onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, phone: e.target.value})}
                    placeholder="+221 77 123 45 67"
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Véhicule *</label>
                  <select
                    value={newDeliveryPerson.vehicle}
                    onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, vehicle: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="">Choisir...</option>
                    <option value="Moto">Moto</option>
                    <option value="Voiture">Voiture</option>
                    <option value="Vélo">Vélo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (optionnel)</label>
                <input
                  type="email"
                  value={newDeliveryPerson.email}
                  onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, email: e.target.value})}
                  placeholder="mamadou.diallo@email.com"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Zones de livraison</label>
                <select
                  multiple
                  value={deliveryPersonZonesInput}
                  onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                    setDeliveryPersonZonesInput(selectedOptions);
                  }}
                  className="w-full p-2 border border-border rounded-lg min-h-24"
                >
                  {deliveryZones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} ({zone.areas.join(', ')})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Maintenez Ctrl (ou Cmd) pour sélectionner plusieurs zones
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newDeliveryPerson.active}
                    onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, active: e.target.checked})}
                  />
                  <span className="text-sm">Livreur actif</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddDeliveryPersonModal(false);
                  setNewDeliveryPerson({
                    name: '',
                    phone: '',
                    email: '',
                    vehicle: '',
                    zones: [],
                    active: true,
                    rating: 0,
                    totalDeliveries: 0
                  });
                  setDeliveryPersonZonesInput([]);
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddDeliveryPerson}
                disabled={!newDeliveryPerson.name || !newDeliveryPerson.phone || !newDeliveryPerson.vehicle}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Livreur */}
      {editingDeliveryPerson && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier le livreur</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom complet *</label>
                <input
                  type="text"
                  value={editingDeliveryPerson.name}
                  onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Téléphone *</label>
                  <input
                    type="text"
                    value={editingDeliveryPerson.phone}
                    onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, phone: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Véhicule *</label>
                  <select
                    value={editingDeliveryPerson.vehicle}
                    onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, vehicle: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="Moto">Moto</option>
                    <option value="Voiture">Voiture</option>
                    <option value="Vélo">Vélo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (optionnel)</label>
                <input
                  type="email"
                  value={editingDeliveryPerson.email}
                  onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, email: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Zones de livraison</label>
                <select
                  multiple
                  value={deliveryPersonZonesInput}
                  onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                    setDeliveryPersonZonesInput(selectedOptions);
                  }}
                  className="w-full p-2 border border-border rounded-lg min-h-24"
                >
                  {deliveryZones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} ({zone.areas.join(', ')})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Maintenez Ctrl (ou Cmd) pour sélectionner plusieurs zones
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingDeliveryPerson.active}
                    onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, active: e.target.checked})}
                  />
                  <span className="text-sm">Livreur actif</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setEditingDeliveryPerson(null);
                  setDeliveryPersonZonesInput([]);
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveDeliveryPerson}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter Catégorie */}
      {addCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter une catégorie</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la catégorie *</label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                  placeholder="ex: Yaourts glacés"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description (optionnel)</label>
                <textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                  placeholder="Décrivez la catégorie..."
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newCategory.active}
                    onChange={(e) => setNewCategory({...newCategory, active: e.target.checked})}
                  />
                  <span className="text-sm">Catégorie active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddCategoryModal(false);
                  setNewCategory({
                    name: '',
                    description: '',
                    active: true
                  });
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddCategory}
                disabled={!newCategory.name}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Catégorie */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier la catégorie</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la catégorie *</label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description (optionnel)</label>
                <textarea
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({...editingCategory, description: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingCategory.active}
                    onChange={(e) => setEditingCategory({...editingCategory, active: e.target.checked})}
                  />
                  <span className="text-sm">Catégorie active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingCategory(null)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveCategory}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter Taille */}
      {addSizeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter une taille</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la taille *</label>
                <input
                  type="text"
                  value={newSize.nom}
                  onChange={(e) => setNewSize({...newSize, nom: e.target.value})}
                  placeholder="ex: Petit, Moyen, Maxi, Géant..."
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Prix (FCFA) *</label>
                <input
                  type="number"
                  value={newSize.prix}
                  onChange={(e) => setNewSize({...newSize, prix: parseInt(e.target.value) || 0})}
                  placeholder="2500"
                  className="w-full p-2 border border-border rounded-lg"
                  min="0"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Fruits</label>
                  <input
                    type="number"
                    value={newSize.maxFruits}
                    onChange={(e) => setNewSize({...newSize, maxFruits: parseInt(e.target.value) || 1})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Sauces</label>
                  <input
                    type="number"
                    value={newSize.maxSauces}
                    onChange={(e) => setNewSize({...newSize, maxSauces: parseInt(e.target.value) || 1})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="1"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newSize.cerealesAutorise}
                      onChange={(e) => setNewSize({...newSize, cerealesAutorise: e.target.checked})}
                    />
                    <span className="text-sm">Céréales</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddSizeModal(false);
                  setNewSize({
                    name: 'moyen',
                    price: 0,
                    fruits: 1,
                    sauces: 1,
                    cereales: true
                  });
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddSize}
                disabled={!newSize.name || newSize.price === undefined}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Taille */}
      {editingSize && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier la taille</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la taille *</label>
                <input
                  type="text"
                  value={editingSize.nom}
                  onChange={(e) => setEditingSize({...editingSize, nom: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Prix (FCFA) *</label>
                <input
                  type="number"
                  value={editingSize.prix}
                  onChange={(e) => setEditingSize({...editingSize, prix: parseInt(e.target.value) || 0})}
                  className="w-full p-2 border border-border rounded-lg"
                  min="0"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Fruits</label>
                  <input
                    type="number"
                    value={editingSize.maxFruits}
                    onChange={(e) => setEditingSize({...editingSize, maxFruits: parseInt(e.target.value) || 1})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Sauces</label>
                  <input
                    type="number"
                    value={editingSize.maxSauces}
                    onChange={(e) => setEditingSize({...editingSize, maxSauces: parseInt(e.target.value) || 1})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="1"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={editingSize.cerealesAutorise}
                      onChange={(e) => setEditingSize({...editingSize, cerealesAutorise: e.target.checked})}
                    />
                    <span className="text-sm">Céréales</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingSize(null)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveSize}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Gestion Fruits */}
      {fruitsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto border border-orange-100 p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-orange-200">
              <h3 className="text-xl font-bold text-orange-800 flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-full">
                  <Apple className="h-6 w-6" />
                </div>
                <span>Gestion des fruits</span>
              </h3>
              <button
                onClick={() => setFruitsModal(false)}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-gray-100 rounded-full transition-colors"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-3 text-gray-700">Ajouter plusieurs fruits (un par ligne)</label>
                <textarea
                  value={bulkFruits}
                  onChange={(e) => setBulkFruits(e.target.value)}
                  placeholder="Fraise&#10;Banane&#10;Mangue&#10;Ananas&#10;etc."
                  className="w-full p-4 border border-orange-200 rounded-lg h-36 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none bg-orange-50/30"
                />
                <p className="text-xs text-muted-foreground mt-2 flex items-center space-x-1">
                  <AlertCircle className="h-3 w-3" />
                  <span>Les doublons seront automatiquement ignorés</span>
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-3 text-sm text-muted-foreground">Fruits existants ({creationOptions.fruits.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {creationOptions.fruits.map((fruit) => (
                    <div key={fruit} className="bg-gradient-to-r from-orange-50 to-orange-100/50 border border-orange-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                      {editingFruit === fruit ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editFruitValue}
                            onChange={(e) => setEditFruitValue(e.target.value)}
                            className="flex-1 text-sm px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') saveEditingFruit();
                              if (e.key === 'Escape') cancelEditingFruit();
                            }}
                            autoFocus
                          />
                          <button
                            onClick={saveEditingFruit}
                            className="text-green-600 hover:text-green-800 p-2 rounded-md hover:bg-green-100 transition-colors"
                            title="Sauvegarder"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={cancelEditingFruit}
                            className="text-gray-600 hover:text-gray-800 p-2 rounded-md hover:bg-gray-100 transition-colors"
                            title="Annuler"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <Apple className="h-4 w-4 text-orange-600" />
                            <span className="font-medium text-sm">{fruit}</span>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => startEditingFruit(fruit)}
                              className="text-orange-600 hover:text-orange-800 p-2 rounded-md transition-colors hover:bg-orange-100"
                              title="Modifier"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRemoveFruit(fruit)}
                              className="text-red-600 hover:text-red-800 p-2 rounded-md transition-colors hover:bg-red-100"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-8 pt-4 border-t border-orange-100">
              <button
                onClick={() => {
                  setFruitsModal(false);
                  setBulkFruits('');
                }}
                className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleBulkAddFruits}
                disabled={!bulkFruits.trim()}
                className="bg-orange-500 text-white px-6 py-2.5 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm hover:shadow-md"
              >
                Ajouter les fruits
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Gestion Sauces */}
      {saucesModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto border border-blue-100 p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-blue-200">
              <h3 className="text-xl font-bold text-blue-800 flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Cookie className="h-6 w-6" />
                </div>
                <span>Gestion des sauces</span>
              </h3>
              <button
                onClick={() => setSaucesModal(false)}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-gray-100 rounded-full transition-colors"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-3 text-gray-700">Ajouter plusieurs sauces (une par ligne)</label>
                <textarea
                  value={bulkSauces}
                  onChange={(e) => setBulkSauces(e.target.value)}
                  placeholder="Caramel&#10;Chocolat&#10;Miel&#10;Confiture de fraise&#10;etc."
                  className="w-full p-4 border border-blue-200 rounded-lg h-36 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-blue-50/30"
                />
                <p className="text-xs text-muted-foreground mt-2 flex items-center space-x-1">
                  <AlertCircle className="h-3 w-3" />
                  <span>Les doublons seront automatiquement ignorés</span>
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-3 text-sm text-muted-foreground">Sauces existantes ({creationOptions.sauces.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {creationOptions.sauces.map((sauce) => (
                    <div key={sauce} className="bg-gradient-to-r from-blue-50 to-blue-100/50 border border-blue-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                      {editingSauce === sauce ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editSauceValue}
                            onChange={(e) => setEditSauceValue(e.target.value)}
                            className="flex-1 text-sm px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') saveEditingSauce();
                              if (e.key === 'Escape') cancelEditingSauce();
                            }}
                            autoFocus
                          />
                          <button
                            onClick={saveEditingSauce}
                            className="text-green-600 hover:text-green-800 p-2 rounded-md hover:bg-green-100 transition-colors"
                            title="Sauvegarder"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={cancelEditingSauce}
                            className="text-gray-600 hover:text-gray-800 p-2 rounded-md hover:bg-gray-100 transition-colors"
                            title="Annuler"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <Cookie className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-sm">{sauce}</span>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => startEditingSauce(sauce)}
                              className="text-blue-600 hover:text-blue-800 p-2 rounded-md transition-colors hover:bg-blue-100"
                              title="Modifier"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRemoveSauce(sauce)}
                              className="text-red-600 hover:text-red-800 p-2 rounded-md transition-colors hover:bg-red-100"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-8 pt-4 border-t border-blue-100">
              <button
                onClick={() => {
                  setSaucesModal(false);
                  setBulkSauces('');
                }}
                className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleBulkAddSauces}
                disabled={!bulkSauces.trim()}
                className="bg-blue-500 text-white px-6 py-2.5 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm hover:shadow-md"
              >
                Ajouter les sauces
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Gestion Céréales */}
      {cerealesModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto border border-purple-100 p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-purple-200">
              <h3 className="text-xl font-bold text-purple-800 flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-full">
                  <Wheat className="h-6 w-6" />
                </div>
                <span>Gestion des céréales</span>
              </h3>
              <button
                onClick={() => setCerealesModal(false)}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-gray-100 rounded-full transition-colors"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-3 text-gray-700">Ajouter plusieurs céréales (une par ligne)</label>
                <textarea
                  value={bulkCereales}
                  onChange={(e) => setBulkCereales(e.target.value)}
                  placeholder="Granola&#10;Flocons d'avoine&#10;Céréales au miel&#10;Muesli&#10;etc."
                  className="w-full p-4 border border-purple-200 rounded-lg h-36 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none bg-purple-50/30"
                />
                <p className="text-xs text-muted-foreground mt-2 flex items-center space-x-1">
                  <AlertCircle className="h-3 w-3" />
                  <span>Les doublons seront automatiquement ignorés</span>
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-3 text-sm text-muted-foreground">Céréales existantes ({creationOptions.cereales.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {creationOptions.cereales.map((cereale) => (
                    <div key={cereale} className="bg-gradient-to-r from-purple-50 to-purple-100/50 border border-purple-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                      {editingCereale === cereale ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editCerealeValue}
                            onChange={(e) => setEditCerealeValue(e.target.value)}
                            className="flex-1 text-sm px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') saveEditingCereale();
                              if (e.key === 'Escape') cancelEditingCereale();
                            }}
                            autoFocus
                          />
                          <button
                            onClick={saveEditingCereale}
                            className="text-green-600 hover:text-green-800 p-2 rounded-md hover:bg-green-100 transition-colors"
                            title="Sauvegarder"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={cancelEditingCereale}
                            className="text-gray-600 hover:text-gray-800 p-2 rounded-md hover:bg-gray-100 transition-colors"
                            title="Annuler"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <Wheat className="h-4 w-4 text-purple-600" />
                            <span className="font-medium text-sm">{cereale}</span>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => startEditingCereale(cereale)}
                              className="text-purple-600 hover:text-purple-800 p-2 rounded-md transition-colors hover:bg-purple-100"
                              title="Modifier"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRemoveCereale(cereale)}
                              className="text-red-600 hover:text-red-800 p-2 rounded-md transition-colors hover:bg-red-100"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-8 pt-4 border-t border-purple-100">
              <button
                onClick={() => {
                  setCerealesModal(false);
                  setBulkCereales('');
                }}
                className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleBulkAddCereales}
                disabled={!bulkCereales.trim()}
                className="bg-purple-500 text-white px-6 py-2.5 rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm hover:shadow-md"
              >
                Ajouter les céréales
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {isSuccessToastVisible && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-3">
          <CheckCircle className="h-5 w-5" />
          <span>{successMessage}</span>
          <button
            onClick={() => setIsSuccessToastVisible(false)}
            className="ml-2 hover:bg-green-700 rounded-full p-1"
          >
            <XCircle className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
