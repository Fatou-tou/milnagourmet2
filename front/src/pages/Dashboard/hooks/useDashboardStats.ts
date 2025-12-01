import { useState, useEffect, useCallback } from 'react';
import { Order, Product, User } from '@/types';
import { allProducts } from '@/data/products';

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

export function useDashboardStats(orders: Order[], products: Product[], users: User[]) {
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

  const calculateStats = useCallback(() => {
    // Utiliser les données mock pour l'instant
    const finalProductsData = allProducts;
    const finalActiveProducts = finalProductsData.filter(product => !product.archived);

    // Calculer les statistiques
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter(order => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);

    const pendingOrders = orders.filter(order => order.status === 'pending').length;
    const totalProducts = finalProductsData.filter(p => !p.archived).length;
    const totalUsers = users.filter(u => u.role !== 'admin').length;

    // Clients actifs (utilisateurs non bloqués ayant passé au moins une commande)
    const activeCustomers = users.filter(user =>
      user.role !== 'admin' &&
      !user.blocked &&
      user.orders &&
      user.orders.length > 0
    ).length;

    // Générer des données mock pour les graphiques si pas assez de données réelles
    const mockSalesData = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      // Données plus réalistes avec tendance croissante
      const trend = i / 30; // 0 à 1
      const baseRevenue = 45000 + (trend * 35000) + (Math.random() - 0.5) * 15000; // 45k-80k FCFA avec tendance
      const baseOrders = 2 + (trend * 6) + (Math.random() - 0.5) * 2; // 2-8 commandes avec tendance
      return {
        date: date.toISOString().split('T')[0],
        revenue: Math.max(0, Math.round(baseRevenue)),
        orders: Math.max(0, Math.round(baseOrders))
      };
    });

    const mockCategoryData = [
      { category: 'Crémeux', count: 45, revenue: 180000 },
      { category: 'Liquide', count: 32, revenue: 128000 },
      { category: 'Création', count: 28, revenue: 196000 }
    ];

    // Données mock plus détaillées pour les graphiques
    const mockOrderStatusData = [
      { status: 'En attente', count: 8 },
      { status: 'Confirmée', count: 15 },
      { status: 'Prête', count: 12 },
      { status: 'Livrée', count: 35 },
      { status: 'Annulée', count: 3 }
    ];

    const mockSizeData = [
      { size: 'Moyen', count: 18, revenue: 126000 },
      { size: 'Maxi', count: 10, revenue: 70000 }
    ];

    const mockTopFruits = [
      { name: 'Fraise', count: 25 },
      { name: 'Banane', count: 20 },
      { name: 'Mangue', count: 18 },
      { name: 'Ananas', count: 15 },
      { name: 'Kiwi', count: 12 },
      { name: 'Passion', count: 10 },
      { name: 'Pomme', count: 8 }
    ];

    const mockTopSauces = [
      { name: 'Caramel', count: 22 },
      { name: 'Chocolat', count: 19 },
      { name: 'Miel', count: 16 },
      { name: 'Confiture de fraise', count: 14 },
      { name: 'Nutella', count: 11 },
      { name: 'Confiture d\'abricot', count: 9 },
      { name: 'Sirop d\'érable', count: 7 }
    ];

    const mockTopCereales = [
      { name: 'Granola', count: 20 },
      { name: 'Flocons d\'avoine', count: 17 },
      { name: 'Céréales au miel', count: 15 },
      { name: 'Muesli', count: 13 },
      { name: 'Pépites de chocolat', count: 10 },
      { name: 'Noix concassées', count: 8 },
      { name: 'Amandes effilées', count: 6 }
    ];

    // Produits les plus vendus
    const productSales = new Map<string, { product: Product; totalSold: number; revenue: number }>();

    orders.forEach(order => {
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
      .slice(0, 5); // Top 5 produits

    // Commandes récentes (les 5 plus récentes)
    const recentOrders = orders
      .sort((a, b) => new Date(b.date || b.createdAt || '').getTime() - new Date(a.date || a.createdAt || '').getTime())
      .slice(0, 5);

    // Commandes d'aujourd'hui
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = orders.filter(order => {
      const orderDate = new Date(order.date || order.createdAt || '');
      return orderDate >= today;
    }).length;

    const todayRevenue = orders
      .filter(order => {
        const orderDate = new Date(order.date || order.createdAt || '');
        return orderDate >= today && order.status !== 'cancelled';
      })
      .reduce((sum, order) => sum + order.total, 0);

    // Commandes de la semaine
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - 7);
    const weekOrders = orders.filter(order => {
      const orderDate = new Date(order.date || order.createdAt || '');
      return orderDate >= weekStart;
    }).length;

    const weekRevenue = orders
      .filter(order => {
        const orderDate = new Date(order.date || order.createdAt || '');
        return orderDate >= weekStart && order.status !== 'cancelled';
      })
      .reduce((sum, order) => sum + order.total, 0);

    // Commandes du mois
    const monthStart = new Date(today);
    monthStart.setDate(1);
    const monthOrders = orders.filter(order => {
      const orderDate = new Date(order.date || order.createdAt || '');
      return orderDate >= monthStart;
    }).length;

    const monthRevenue = orders
      .filter(order => {
        const orderDate = new Date(order.date || order.createdAt || '');
        return orderDate >= monthStart && order.status !== 'cancelled';
      })
      .reduce((sum, order) => sum + order.total, 0);

    // Top ingrédients populaires
    let topFruits = [];
    let topSauces = [];
    let topCereales = [];

    if (orders.some(order => order.items.some(item => item.product?.category === 'creation' && item.customCreation))) {
      const fruitCount = new Map<string, number>();
      const sauceCount = new Map<string, number>();
      const cerealeCount = new Map<string, number>();

      orders.forEach(order => {
        if (order.status !== 'cancelled') {
          order.items.forEach(item => {
            if (item.product?.category === 'creation' && item.customCreation) {
              // Compter les fruits
              item.customCreation.selectedFruits?.forEach(fruit => {
                fruitCount.set(fruit, (fruitCount.get(fruit) || 0) + item.quantity);
              });
              // Compter les sauces
              item.customCreation.selectedSauces?.forEach(sauce => {
                sauceCount.set(sauce, (sauceCount.get(sauce) || 0) + item.quantity);
              });
              // Compter les céréales
              item.customCreation.selectedCereales?.forEach(cereale => {
                cerealeCount.set(cereale, (cerealeCount.get(cereale) || 0) + item.quantity);
              });
            }
          });
        }
      });

      topFruits = Array.from(fruitCount.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      topSauces = Array.from(sauceCount.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      topCereales = Array.from(cerealeCount.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
    } else {
      topFruits = mockTopFruits;
      topSauces = mockTopSauces;
      topCereales = mockTopCereales;
    }

    // Données pour graphique évolution des ventes (30 jours)
    const salesData: Array<{ date: string; revenue: number; orders: number }> = [];
    if (orders.length > 10) {
      // Utiliser les vraies données si disponibles
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      for (let i = 0; i < 30; i++) {
        const date = new Date(thirtyDaysAgo);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        const dayOrders = orders.filter(order => {
          const orderDate = new Date(order.date || order.createdAt || '').toISOString().split('T')[0];
          return orderDate === dateStr && order.status !== 'cancelled';
        });

        const dayRevenue = dayOrders.reduce((sum, order) => sum + order.total, 0);
        const dayOrderCount = dayOrders.length;

        salesData.push({
          date: dateStr,
          revenue: dayRevenue,
          orders: dayOrderCount
        });
      }
    } else {
      // Utiliser les données mock
      salesData.push(...mockSalesData);
    }

    // Données pour graphique répartition par catégories
    const categoryData = [];
    if (orders.length > 5) {
      const categoryCount = new Map<string, { count: number; revenue: number }>();
      orders.forEach(order => {
        if (order.status !== 'cancelled') {
          order.items.forEach(item => {
            const category = item.product?.category || 'autre';
            const existing = categoryCount.get(category) || { count: 0, revenue: 0 };
            existing.count += item.quantity;
            existing.revenue += item.price * item.quantity;
            categoryCount.set(category, existing);
          });
        }
      });

      categoryData.push(...Array.from(categoryCount.entries())
        .map(([category, data]) => ({
          category: category === 'cremeux' ? 'Crémeux' :
                    category === 'liquide' ? 'Liquide' :
                    category === 'creation' ? 'Création' : 'Autre',
          count: data.count,
          revenue: data.revenue
        })));
    } else {
      categoryData.push(...mockCategoryData);
    }

    // Données pour graphique répartition par taille
    const sizeData = [];
    if (orders.some(order => order.items.some(item => item.product?.category === 'creation'))) {
      const sizeCount = new Map<string, { count: number; revenue: number }>();
      orders.forEach(order => {
        if (order.status !== 'cancelled') {
          order.items.forEach(item => {
            if (item.product?.category === 'creation' && item.customCreation) {
              const size = item.customCreation.size.name;
              const existing = sizeCount.get(size) || { count: 0, revenue: 0 };
              existing.count += item.quantity;
              existing.revenue += item.price * item.quantity;
              sizeCount.set(size, existing);
            }
          });
        }
      });

      sizeData.push(...Array.from(sizeCount.entries())
        .map(([size, data]) => ({
          size: size === 'moyen' ? 'Moyen' : size === 'maxi' ? 'Maxi' : size,
          count: data.count,
          revenue: data.revenue
        })));
    } else {
      sizeData.push(...mockSizeData);
    }

    // Données pour graphique statut des commandes
    const orderStatusData = [];
    if (orders.length > 0) {
      orderStatusData.push(
        { status: 'En attente', count: orders.filter(o => o.status === 'pending').length },
        { status: 'Confirmée', count: orders.filter(o => o.status === 'confirmed').length },
        { status: 'Prête', count: orders.filter(o => o.status === 'ready').length },
        { status: 'Livrée', count: orders.filter(o => o.status === 'delivered').length },
        { status: 'Annulée', count: orders.filter(o => o.status === 'cancelled').length }
      );
    } else {
      // Utiliser les données mock si pas de commandes réelles
      orderStatusData.push(...mockOrderStatusData);
    }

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
  }, [orders, users]);

  useEffect(() => {
    calculateStats();
  }, [calculateStats]);

  return stats;
}