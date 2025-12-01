import { useState, useEffect, useCallback } from 'react';
import { api } from '@/services/api';
import { Order, Product, User, Customer, DeliveryZone, DeliveryPerson, StoreHours, ProductCategoryItem, CreationSize, CreationOptions } from '@/types';

export function useDashboardData() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [allProductsForTab, setAllProductsForTab] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [deliveryPersons, setDeliveryPersons] = useState<DeliveryPerson[]>([]);
  const [storeHours, setStoreHours] = useState<StoreHours[]>([]);
  const [productCategories, setProductCategories] = useState<ProductCategoryItem[]>([]);
  const [creationSizes, setCreationSizes] = useState<CreationSize[]>([]);
  const [creationOptions, setCreationOptions] = useState<CreationOptions>({
    fruits: [],
    sauces: [], 
    cereales: []
  });
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        ordersData,
        productsData,
        usersData,
        zonesData,
        deliveryPersonsData,
        storeHoursData,
        categoriesData,
        creationSizesData,
        creationOptionsData
      ] = await Promise.all([
        api.getOrders(),
        api.getProducts(),
        api.getUsers?.(),
        api.getDeliveryZones?.(),
        api.getDeliveryPersons?.(),
        api.getStoreHours(),
        api.getProductCategories(),
        api.getCreationSizes?.(),
        api.getCreationOptions?.()
      ]);

      const productsArray = (productsData?.data ?? productsData ?? []);
      const usersArray = (usersData?.data ?? usersData ?? []) as any[];
      const activeProducts = productsArray.filter(product => !product.archived);
      const regularUsers = usersArray.filter(user => user.role !== 'admin');

      setOrders(ordersData.data ?? ordersData ?? []);
      setAllProductsForTab(productsData.data ?? productsData ?? []);
      setProducts(activeProducts);
      setUsers((usersData?.data ?? usersData ?? []) as any[]);
      setDeliveryZones((zonesData?.data ?? zonesData ?? []) as any[]);
      setDeliveryPersons((deliveryPersonsData?.data ?? deliveryPersonsData ?? []) as any[]);
      setStoreHours(storeHoursData.data ?? storeHoursData ?? []);
      setProductCategories(categoriesData.data ?? categoriesData ?? []);
      setCreationSizes(creationSizesData.data ?? creationSizesData ?? []);
      setCreationOptions(creationOptionsData.data ?? creationOptionsData ?? { fruits: [], sauces: [], cereales: [] });

      const customersData = calculateCustomersFromOrders(ordersData.data ?? ordersData ?? []);
      setCustomers(customersData);

      localStorage.setItem('milna-product-categories', JSON.stringify(categoriesData));
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, []);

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

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return {
    orders,
    products,
    users,
    customers,
    deliveryZones,
    deliveryPersons,
    storeHours,
    productCategories,
    creationSizes,
    creationOptions,
    loading,
    loadDashboardData,
    setOrders,
    setProducts,
    setUsers,
    setCustomers,
    setDeliveryZones,
    setDeliveryPersons,
    setStoreHours,
    setProductCategories,
    setCreationSizes,
    setCreationOptions,
    allProductsForTab
  };
}