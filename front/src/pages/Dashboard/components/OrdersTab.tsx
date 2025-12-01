import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Order } from '@/types';

interface OrdersTabProps {
  orders: Order[];
  setIsOrderManagementOpen: (open: boolean) => void;
}

export function OrdersTab({ orders, setIsOrderManagementOpen }: OrdersTabProps) {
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
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'ready' ? 'bg-green-100 text-green-800' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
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
}