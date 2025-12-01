import React from 'react';
import {
  BarChart3,
  ShoppingCart,
  DollarSign,
  Users,
  Clock,
  Package,
  TrendingUp,
  Apple,
  Cookie,
  Wheat
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order, Product } from '@/types';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';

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
  Legend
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

interface OverviewTabProps {
  stats: DashboardStats;
  setActiveTab: (tab: 'overview' | 'orders' | 'products' | 'users' | 'customers' | 'analytics' | 'delivery' | 'promotions' | 'settings') => void;
  setIsOrderManagementOpen: (open: boolean) => void;
}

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

export function OverviewTab({ stats, setActiveTab, setIsOrderManagementOpen }: OverviewTabProps) {
  const salesOverTimeData = {
    labels: stats.salesData.map((d) => d.date),
    datasets: [
      {
        label: 'Revenus',
        data: stats.salesData.map((d) => d.revenue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.3)',
        yAxisID: 'y',
        tension: 0.3,
      },
      {
        label: 'Commandes',
        data: stats.salesData.map((d) => d.orders),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.3)',
        yAxisID: 'y1',
        tension: 0.3,
      },
    ],
  };

  const categoryData = {
    labels: stats.categoryData.map((c) => c.category),
    datasets: [
      {
        label: 'Revenus',
        data: stats.categoryData.map((c) => c.revenue),
        backgroundColor: ['#60a5fa', '#34d399', '#f59e0b', '#f43f5e', '#a78bfa', '#f97316', '#22d3ee', '#84cc16'],
        borderWidth: 1,
      },
    ],
  };

  const sizeData = {
    labels: stats.sizeData.map((s) => s.size),
    datasets: [
      {
        label: 'Revenus',
        data: stats.sizeData.map((s) => s.revenue),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
      },
    ],
  };

  const orderStatusData = {
    labels: stats.orderStatusData.map((s) => s.status),
    datasets: [
      {
        label: 'Commandes',
        data: stats.orderStatusData.map((s) => s.count),
        backgroundColor: ['#60a5fa', '#34d399', '#f59e0b', '#f43f5e', '#a78bfa'],
      },
    ],
  };

  return (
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

        {/* Statut des commandes */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Statut des commandes</h3>
          <div className="h-64">
            <Pie
              data={orderStatusData}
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
}