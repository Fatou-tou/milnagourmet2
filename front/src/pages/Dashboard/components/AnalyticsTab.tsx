import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Product, Order } from '@/types';

// Import direct des composants Chart.js
import { Line, Bar, Pie } from 'react-chartjs-2';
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

interface AnalyticsTabProps {
  stats: DashboardStats;
}

export function AnalyticsTab({ stats }: AnalyticsTabProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [metricType, setMetricType] = useState<'revenue' | 'orders' | 'customers'>('revenue');

  // Données pour les graphiques avancés
  const revenueOverTimeData = {
    labels: stats.salesData.map(d => d.date),
    datasets: [
      {
        label: 'Revenus',
        data: stats.salesData.map(d => d.revenue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const ordersOverTimeData = {
    labels: stats.salesData.map(d => d.date),
    datasets: [
      {
        label: 'Commandes',
        data: stats.salesData.map(d => d.orders),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const categoryPerformanceData = {
    labels: stats.categoryData.map(c => c.category),
    datasets: [
      {
        label: 'Revenus',
        data: stats.categoryData.map(c => c.revenue),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const sizePerformanceData = {
    labels: stats.sizeData.map(s => s.size),
    datasets: [
      {
        label: 'Revenus par taille',
        data: stats.sizeData.map(s => s.revenue),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
    ],
  };

  const orderStatusDistribution = {
    labels: stats.orderStatusData.map(s => s.status),
    datasets: [
      {
        data: stats.orderStatusData.map(s => s.count),
        backgroundColor: [
          'rgba(245, 158, 11, 0.8)', // En attente
          'rgba(59, 130, 246, 0.8)', // Confirmée
          'rgba(16, 185, 129, 0.8)', // Prête
          'rgba(34, 197, 94, 0.8)', // Livrée
          'rgba(239, 68, 68, 0.8)', // Annulée
        ],
        borderWidth: 1,
      },
    ],
  };

  // Calculs d'indicateurs de performance
  const calculateGrowthRate = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const revenueGrowth = calculateGrowthRate(stats.monthRevenue, stats.monthRevenue * 0.9); // Simulé
  const ordersGrowth = calculateGrowthRate(stats.monthOrders, stats.monthOrders * 0.85); // Simulé
  const customersGrowth = calculateGrowthRate(stats.activeCustomers, stats.activeCustomers * 0.95); // Simulé

  const averageOrderValue = stats.monthOrders > 0 ? stats.monthRevenue / stats.monthOrders : 0;
  const customerLifetimeValue = stats.activeCustomers > 0 ? stats.totalRevenue / stats.activeCustomers : 0;

  return (
    <div className="space-y-6">
      {/* Indicateurs de performance clés */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Croissance Revenus</p>
              <p className={`text-2xl font-bold ${revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {revenueGrowth >= 0 ? '+' : ''}{revenueGrowth.toFixed(1)}%
              </p>
            </div>
            {revenueGrowth >= 0 ? (
              <TrendingUp className="h-8 w-8 text-green-600" />
            ) : (
              <TrendingDown className="h-8 w-8 text-red-600" />
            )}
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Croissance Commandes</p>
              <p className={`text-2xl font-bold ${ordersGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {ordersGrowth >= 0 ? '+' : ''}{ordersGrowth.toFixed(1)}%
              </p>
            </div>
            {ordersGrowth >= 0 ? (
              <TrendingUp className="h-8 w-8 text-green-600" />
            ) : (
              <TrendingDown className="h-8 w-8 text-red-600" />
            )}
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Panier Moyen</p>
              <p className="text-2xl font-bold text-blue-600">
                {averageOrderValue.toFixed(0)} FCFA
              </p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Valeur Client</p>
              <p className="text-2xl font-bold text-purple-600">
                {customerLifetimeValue.toFixed(0)} FCFA
              </p>
            </div>
            <BarChart3 className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Contrôles de période */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Période:</span>
          </div>
          <div className="flex space-x-2">
            {[
              { value: '7d', label: '7 jours' },
              { value: '30d', label: '30 jours' },
              { value: '90d', label: '90 jours' },
              { value: '1y', label: '1 an' },
            ].map((period) => (
              <button
                key={period.value}
                onClick={() => setTimeRange(period.value as '7d' | '30d' | '90d' | '1y')}
                className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                  timeRange === period.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={metricType}
            onChange={(e) => setMetricType(e.target.value as 'revenue' | 'orders' | 'customers')}
            className="px-3 py-1 border border-border rounded-lg text-sm"
          >
            <option value="revenue">Revenus</option>
            <option value="orders">Commandes</option>
            <option value="customers">Clients</option>
          </select>
        </div>
      </div>

      {/* Graphiques principaux */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Évolution des revenus */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Évolution des revenus</h3>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Download className="h-4 w-4" />
            </button>
          </div>
          <div className="h-64">
            <Line
              data={revenueOverTimeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        return `Revenus: ${context.parsed.y.toLocaleString()} FCFA`;
                      }
                    }
                  }
                },
                scales: {
                  x: {
                    type: 'category',
                    labels: stats.salesData.map(d => {
                      const date = new Date(d.date);
                      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
                    })
                  },
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: function(value) {
                        return value.toLocaleString() + ' FCFA';
                      }
                    }
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Évolution des commandes */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Évolution des commandes</h3>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Download className="h-4 w-4" />
            </button>
          </div>
          <div className="h-64">
            <Line
              data={ordersOverTimeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        return `Commandes: ${context.parsed.y}`;
                      }
                    }
                  }
                },
                scales: {
                  x: {
                    type: 'category',
                    labels: stats.salesData.map(d => {
                      const date = new Date(d.date);
                      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
                    })
                  },
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Graphiques de performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance par catégorie */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Performance par catégorie</h3>
          <div className="h-64">
            <Bar
              data={categoryPerformanceData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        return `${context.label}: ${context.parsed.y.toLocaleString()} FCFA`;
                      }
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: function(value) {
                        return value.toLocaleString() + ' FCFA';
                      }
                    }
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Performance par taille */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4">Performance par taille (Créations)</h3>
          <div className="h-64">
            <Bar
              data={sizePerformanceData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        return `${context.label}: ${context.parsed.y.toLocaleString()} FCFA`;
                      }
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: function(value) {
                        return value.toLocaleString() + ' FCFA';
                      }
                    }
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Distribution des statuts de commandes */}
      <div className="bg-card rounded-lg p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Distribution des statuts de commandes</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64">
            <Pie
              data={orderStatusDistribution}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right' as const,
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

          <div className="space-y-4">
            <h4 className="font-medium">Statistiques détaillées</h4>
            <div className="space-y-2">
              {stats.orderStatusData.map((status, index) => {
                const total = stats.orderStatusData.reduce((sum, s) => sum + s.count, 0);
                const percentage = total > 0 ? ((status.count / total) * 100).toFixed(1) : '0.0';

                return (
                  <div key={status.status} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: orderStatusDistribution.datasets[0].backgroundColor[index] }}
                      />
                      <span className="font-medium">{status.status}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold">{status.count}</span>
                      <span className="text-sm text-muted-foreground ml-2">({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Analyse des ingrédients populaires */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top fruits */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4 text-orange-700">Analyse des fruits</h3>
          <div className="space-y-3">
            {stats.topFruits.slice(0, 5).map((fruit, index) => (
              <div key={fruit.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-muted-foreground w-6">#{index + 1}</span>
                  <span className="font-medium">{fruit.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-orange-100 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full"
                      style={{
                        width: `${stats.topFruits.length > 0 ? (fruit.count / stats.topFruits[0].count) * 100 : 0}%`
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold">{fruit.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top sauces */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4 text-blue-700">Analyse des sauces</h3>
          <div className="space-y-3">
            {stats.topSauces.slice(0, 5).map((sauce, index) => (
              <div key={sauce.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-muted-foreground w-6">#{index + 1}</span>
                  <span className="font-medium">{sauce.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-blue-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${stats.topSauces.length > 0 ? (sauce.count / stats.topSauces[0].count) * 100 : 0}%`
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold">{sauce.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top céréales */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <h3 className="text-lg font-semibold mb-4 text-purple-700">Analyse des céréales</h3>
          <div className="space-y-3">
            {stats.topCereales.slice(0, 5).map((cereale, index) => (
              <div key={cereale.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-muted-foreground w-6">#{index + 1}</span>
                  <span className="font-medium">{cereale.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-purple-100 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${stats.topCereales.length > 0 ? (cereale.count / stats.topCereales[0].count) * 100 : 0}%`
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold">{cereale.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Boutons d'export */}
      <div className="flex justify-end space-x-3">
        <button className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          <Download className="h-4 w-4" />
          <span>Exporter le rapport</span>
        </button>
        <button className="flex items-center space-x-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors">
          <RefreshCw className="h-4 w-4" />
          <span>Actualiser</span>
        </button>
      </div>
    </div>
  );
}