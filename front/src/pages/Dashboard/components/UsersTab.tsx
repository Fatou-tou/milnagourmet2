import React, { useState, useEffect } from 'react';
import { Users, Edit, Trash2, User, XCircle, ShoppingCart } from 'lucide-react';
import { api } from '@/services/api';
import { User as UserType, Order } from '@/types';

interface UsersTabProps {
  users: UserType[];
  orders: Order[];
  loadDashboardData: () => Promise<void>;
  displaySuccessToast: (message: string) => void;
  setDeleteModal: (open: React.SetStateAction<{ isOpen: boolean; item?: import("@/types").Product | UserType; type: "product" | "user"; }>) => void;
}

export function UsersTab({ users, orders, loadDashboardData, displaySuccessToast, setDeleteModal }: UsersTabProps) {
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

  const loadAllUsers = async () => {
    try {
      const usersData = await api.getUsers();
      const usersArray = (usersData?.data ?? usersData ?? []) as UserType[];
      const regularUsers = usersArray.filter(user => user.role !== 'admin');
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

  const handleToggleBlock = async (userId: string, currentStatus: boolean) => {
    try {
      await api.updateUser(userId, { blocked: !currentStatus });
      await loadAllUsers();
      displaySuccessToast(`Utilisateur ${!currentStatus ? 'bloqué' : 'débloqué'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  const handleDeleteUser = (user: UserType) => {
    setDeleteModal({ isOpen: true, item: user, type: 'user' });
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
                            <span className={`px-2 py-1 rounded-full text-xs font-medium mt-2 inline-block ${
                              order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'ready' ? 'bg-green-100 text-green-800' :
                              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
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
}