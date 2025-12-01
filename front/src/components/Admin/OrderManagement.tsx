import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Eye, MessageCircle, Send, Download, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order } from '@/types';

interface OrderManagementProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OrderManagement({ isOpen, onClose }: OrderManagementProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [actionMessage, setActionMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // États pour les filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [customerFilter, setCustomerFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadOrders();
    }
  }, [isOpen]);

  const loadOrders = () => {
    try {
      setLoading(true);
      // Utiliser des données mock pour les commandes
      const mockOrders: Order[] = [
        {
          id: 'order-001',
          customer: {
            id: 'user-001',
            name: 'Fatou Diop',
            phone: '+221771234567',
            address: 'Dakar, Sénégal',
            email: 'fatou.diop@email.com'
          },
          items: [
            {
              id: 'item-001',
              product: {
                id: 'cremeux-nature',
                name: 'Gourmet Nature',
                category: 'cremeux',
                price: 450,
                description: 'Yaourt crémeux nature',
                image: '/src/assets/yogurt-nature.jpg',
                available: true,
                archived: false
              },
              quantity: 2,
              price: 450,
              name: 'Gourmet Nature',
              description: 'Yaourt crémeux nature',
              image: '/src/assets/yogurt-nature.jpg'
            }
          ],
          total: 900,
          status: 'pending',
          date: new Date().toISOString(),
          notes: 'Livraison express souhaitée',
          userId: 'user-001',
          createdAt: new Date().toISOString()
        },
        {
          id: 'order-002',
          customer: {
            id: 'user-002',
            name: 'Mamadou Diallo',
            phone: '+221771234568',
            address: 'Libreville, Gabon',
            email: 'mamadou.diallo@email.com'
          },
          items: [
            {
              id: 'item-002',
              product: {
                id: 'liquide-vanille',
                name: 'Gourmet Vanille',
                category: 'liquide',
                price: 2000,
                description: 'Yaourt liquide vanille',
                image: '/src/assets/yogurt-liquid.jpg',
                available: true,
                archived: false
              },
              quantity: 1,
              price: 2000,
              name: 'Gourmet Vanille',
              description: 'Yaourt liquide vanille',
              image: '/src/assets/yogurt-liquid.jpg'
            }
          ],
          total: 2000,
          status: 'confirmed',
          date: new Date(Date.now() - 86400000).toISOString(), // Hier
          notes: 'Commande urgente',
          userId: 'user-002',
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      setOrders(mockOrders);
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = (orderId: string, status: Order['status'], message?: string) => {
    try {
      setIsProcessing(true);

      // Simulation de mise à jour locale
      setOrders(prev => prev.map(order =>
        order.id === orderId ? { ...order, status, notes: message || order.notes } : order
      ));

      // Fermer le modal de détails si ouvert
      setSelectedOrder(null);
      setActionMessage('');

      // Envoyer une notification WhatsApp au client si la commande est confirmée
      if (status === 'confirmed' && selectedOrder) {
        const customerMessage = `✅ *Commande confirmée !*\n\n` +
                               `Merci pour votre commande ! Nous vous contacterons sous peu.\n\n` +
                               `📋 *Récapitulatif de votre commande:*\n` +
                               selectedOrder.items.map((item, index) =>
                                 `${index + 1}. ${item.name} x${item.quantity} - ${item.price * item.quantity} FCFA`
                               ).join('\n') +
                               `\n💰 *Total: ${selectedOrder.total} FCFA*\n\n` +
                               `🍯 Milna Gourmet - Le Salon du Yaourt`;

        const whatsappUrl = `https://wa.me/${selectedOrder.customer?.phone || selectedOrder.customerInfo?.phone}?text=${encodeURIComponent(customerMessage)}`;
        window.open(whatsappUrl, '_blank');
      }

      // Si refusée, envoyer le message personnalisé
      if (status === 'cancelled' && selectedOrder && message) {
        const cancelMessage = `❌ *Commande annulée*\n\n${message}\n\n🍯 Milna Gourmet`;
        const whatsappUrl = `https://wa.me/${selectedOrder.customer?.phone || selectedOrder.customerInfo?.phone}?text=${encodeURIComponent(cancelMessage)}`;
        window.open(whatsappUrl, '_blank');
      }

    } catch (error) {
      console.error('Erreur lors de la mise à jour de la commande:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'delivered': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'confirmed': return 'Confirmée';
      case 'preparing': return 'En préparation';
      case 'ready': return 'Prête';
      case 'delivered': return 'Livrée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  // Fonction de filtrage des commandes
  const filteredOrders = orders.filter(order => {
    // Filtre recherche
    if (searchTerm && !order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !order.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !order.customer?.phone?.includes(searchTerm)) {
      return false;
    }

    // Filtre client
    if (customerFilter && !order.customer?.name?.toLowerCase().includes(customerFilter.toLowerCase())) {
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
  });

  // Fonction d'export CSV
  const exportToCSV = () => {
    const headers = [
      'ID Commande',
      'Client',
      'Téléphone',
      'Adresse',
      'Lieu Livraison',
      'Date',
      'Statut',
      'Total',
      'Articles',
      'Lien WhatsApp'
    ];

    const csvData = filteredOrders.map(order => [
      order.id.slice(-6),
      order.customer?.name || order.customerInfo?.name || 'Client anonyme',
      order.customer?.phone || order.customerInfo?.phone || '',
      order.customer?.address || order.customerInfo?.address || '',
      order.deliveryLocation || '',
      new Date(order.date || order.createdAt || '').toLocaleDateString('fr-FR'),
      getStatusText(order.status),
      order.total + ' FCFA',
      order.items.map(item => `${item.name} x${item.quantity}`).join('; '),
      order.whatsappLink || ''
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `commandes-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-50 animate-fade-in" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-background rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border border-border">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-2xl font-bold">Gestion des Commandes</h2>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                <Filter className="h-4 w-4" />
                <span>Filtres</span>
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Exporter CSV</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Filtres */}
            {showFilters && (
              <div className="bg-muted/50 rounded-lg p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Rechercher</label>
                    <input
                      type="text"
                      placeholder="Nom client, ID, téléphone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Client</label>
                    <input
                      type="text"
                      placeholder="Nom du client..."
                      value={customerFilter}
                      onChange={(e) => setCustomerFilter(e.target.value)}
                      className="w-full p-2 border border-border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Statut</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="all">Tous</option>
                      <option value="pending">En attente</option>
                      <option value="confirmed">Confirmées</option>
                      <option value="preparing">En préparation</option>
                      <option value="ready">Prêtes</option>
                      <option value="delivered">Livrées</option>
                      <option value="cancelled">Annulées</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Période</label>
                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
                      className="w-full p-2 border border-border rounded-lg"
                    >
                      <option value="all">Toutes</option>
                      <option value="today">Aujourd'hui</option>
                      <option value="week">Cette semaine</option>
                      <option value="month">Ce mois</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end mt-4">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setCustomerFilter('');
                      setStatusFilter('all');
                      setDateFilter('all');
                    }}
                    className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Chargement des commandes...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Aucune commande</h3>
                <p className="text-muted-foreground">Les nouvelles commandes apparaîtront ici.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Statistiques rapides */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-card rounded-lg p-4 border border-border text-center">
                    <div className="text-2xl font-bold text-primary">{filteredOrders.length}</div>
                    <div className="text-sm text-muted-foreground">Commandes</div>
                  </div>
                  <div className="bg-card rounded-lg p-4 border border-border text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {filteredOrders.filter(o => o.status === 'delivered').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Livrées</div>
                  </div>
                  <div className="bg-card rounded-lg p-4 border border-border text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {filteredOrders.filter(o => o.status === 'pending').length}
                    </div>
                    <div className="text-sm text-muted-foreground">En attente</div>
                  </div>
                  <div className="bg-card rounded-lg p-4 border border-border text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {filteredOrders.reduce((sum, order) => sum + order.total, 0).toLocaleString()} FCFA
                    </div>
                    <div className="text-sm text-muted-foreground">Total</div>
                  </div>
                </div>

                {filteredOrders.map((order) => (
                  <div key={order.id} className="bg-card rounded-lg p-4 border border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="font-semibold">Commande #{order.id.slice(-6)}</h3>
                          <p className="text-sm text-muted-foreground">
                            {order.customer?.name || 'Client anonyme'} • {new Date(order.date || order.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                          </p>
                          {order.deliveryLocation && (
                            <p className="text-xs text-muted-foreground">
                              📍 {order.deliveryLocation}
                            </p>
                          )}
                          {order.whatsappLink && (
                            <p className="text-xs text-blue-600">
                              💬 Conversation WhatsApp disponible
                            </p>
                          )}
                        </div>
                        <span className={cn(
                          'px-3 py-1 rounded-full text-xs font-medium',
                          getStatusColor(order.status)
                        )}>
                          {getStatusText(order.status)}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-primary">{order.total} FCFA</span>
                        {order.whatsappLink && (
                          <a
                            href={order.whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-muted rounded-full transition-colors"
                            title="Voir conversation WhatsApp"
                          >
                            <MessageCircle className="h-4 w-4 text-green-600" />
                          </a>
                        )}
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 hover:bg-muted rounded-full transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-border">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="text-xl font-bold">Commande #{selectedOrder.id.slice(-6)}</h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Customer Info */}
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Informations client</h4>
                <div className="space-y-1 text-sm">
                  <p><strong>Nom:</strong> {selectedOrder.customer?.name || selectedOrder.customerInfo?.name || 'Non spécifié'}</p>
                  <p><strong>Téléphone:</strong> {selectedOrder.customer?.phone || selectedOrder.customerInfo?.phone || 'Non spécifié'}</p>
                  <p><strong>Adresse:</strong> {selectedOrder.customer?.address || selectedOrder.customerInfo?.address || 'Non spécifiée'}</p>
                  {selectedOrder.deliveryLocation && (
                    <p><strong>Lieu de livraison:</strong> {selectedOrder.deliveryLocation}</p>
                  )}
                  {selectedOrder.whatsappLink && (
                    <p><strong>WhatsApp:</strong> <a href={selectedOrder.whatsappLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Voir conversation</a></p>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-semibold mb-3">Articles commandés</h4>
                <div className="space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex items-center justify-between bg-card rounded-lg p-3 border border-border">
                      <div className="flex items-center space-x-3">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                        )}
                        <div>
                          <h5 className="font-medium">{item.name}</h5>
                          <p className="text-sm text-muted-foreground">Quantité: {item.quantity}</p>
                          {item.customCreation && (
                            <div className="text-xs text-muted-foreground mt-1">
                              <p><strong>Taille:</strong> {item.customCreation.size.name}</p>
                              {item.customCreation.selectedFruits.length > 0 && (
                                <p><strong>Fruits:</strong> {item.customCreation.selectedFruits.join(', ')}</p>
                              )}
                              {item.customCreation.selectedSauces.length > 0 && (
                                <p><strong>Sauces:</strong> {item.customCreation.selectedSauces.join(', ')}</p>
                              )}
                              {item.customCreation.selectedCereales.length > 0 && (
                                <p><strong>Céréales:</strong> {item.customCreation.selectedCereales.join(', ')}</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{item.price * item.quantity} FCFA</p>
                        <p className="text-sm text-muted-foreground">{item.price} FCFA/unité</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-primary">{selectedOrder.total} FCFA</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {selectedOrder.status === 'pending' && (
                <div className="space-y-4">
                  <h4 className="font-semibold">Actions</h4>

                  {/* Accept Order */}
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'confirmed')}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="h-5 w-5" />
                    <span>Accepter la commande</span>
                  </button>

                  {/* Reject Order */}
                  <div className="space-y-2">
                    <textarea
                      value={actionMessage}
                      onChange={(e) => setActionMessage(e.target.value)}
                      placeholder="Message d'annulation (optionnel)"
                      className="w-full p-3 border border-border rounded-lg resize-none"
                      rows={3}
                    />
                    <button
                      onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled', actionMessage)}
                      disabled={isProcessing}
                      className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
                    >
                      <XCircle className="h-5 w-5" />
                      <span>Refuser la commande</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Status Update for other statuses */}
              {['confirmed', 'preparing', 'ready'].includes(selectedOrder.status) && (
                <div className="space-y-4">
                  <h4 className="font-semibold">Mettre à jour le statut</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedOrder.status === 'confirmed' && (
                      <button
                        onClick={() => updateOrderStatus(selectedOrder.id, 'preparing')}
                        disabled={isProcessing}
                        className="flex items-center justify-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
                      >
                        <Clock className="h-4 w-4" />
                        <span>En préparation</span>
                      </button>
                    )}
                    {selectedOrder.status === 'preparing' && (
                      <button
                        onClick={() => updateOrderStatus(selectedOrder.id, 'ready')}
                        disabled={isProcessing}
                        className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Prête</span>
                      </button>
                    )}
                    {selectedOrder.status === 'ready' && (
                      <button
                        onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}
                        disabled={isProcessing}
                        className="flex items-center justify-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                        <span>Livrée</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}