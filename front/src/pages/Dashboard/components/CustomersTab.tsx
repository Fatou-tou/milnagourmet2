import React, { useState } from 'react';
import { Users, Edit, Trash2, User, Plus } from 'lucide-react';
import { Customer } from '@/types';

interface CustomersTabProps {
  customers: Customer[];
  displaySuccessToast: (message: string) => void;
}

export function CustomersTab({ customers, displaySuccessToast }: CustomersTabProps) {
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
    customers.push(customerToAdd);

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
    const index = customers.findIndex(c => c.id === editingCustomer.id);
    if (index !== -1) {
      customers[index] = editingCustomer;
    }

    setEditingCustomer(null);
    displaySuccessToast(`Client "${editingCustomer.firstName} ${editingCustomer.lastName}" modifié avec succès`);
  };

  const handleDeleteCustomer = async (customerId: string, customerName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le client "${customerName}" ?`)) return;

    // Pour l'instant, on simule la suppression (en vrai projet, utiliser l'API)
    const index = customers.findIndex(c => c.id === customerId);
    if (index !== -1) {
      customers.splice(index, 1);
    }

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
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        customer.status === 'regular' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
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

      {/* Modal Ajouter Client */}
      {addCustomerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter un client</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prénom *</label>
                  <input
                    type="text"
                    value={newCustomer.firstName}
                    onChange={(e) => setNewCustomer({...newCustomer, firstName: e.target.value})}
                    placeholder="Jean"
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nom *</label>
                  <input
                    type="text"
                    value={newCustomer.lastName}
                    onChange={(e) => setNewCustomer({...newCustomer, lastName: e.target.value})}
                    placeholder="Dupont"
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Téléphone *</label>
                <input
                  type="text"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                  placeholder="+221 77 123 45 67"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (optionnel)</label>
                <input
                  type="email"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})}
                  placeholder="jean.dupont@email.com"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Adresse (optionnel)</label>
                <input
                  type="text"
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer({...newCustomer, address: e.target.value})}
                  placeholder="Dakar, Sénégal"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Statut</label>
                  <select
                    value={newCustomer.status}
                    onChange={(e) => setNewCustomer({...newCustomer, status: e.target.value as 'new' | 'regular'})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="new">Nouveau</option>
                    <option value="regular">Régulier</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newCustomer.whatsappOffersEnabled}
                      onChange={(e) => setNewCustomer({...newCustomer, whatsappOffersEnabled: e.target.checked})}
                    />
                    <span className="text-sm">Offres WhatsApp</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddCustomerModal(false);
                  setNewCustomer({
                    firstName: '',
                    lastName: '',
                    phone: '',
                    email: '',
                    address: '',
                    status: 'new',
                    whatsappOffersEnabled: false
                  });
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddCustomer}
                disabled={!newCustomer.firstName || !newCustomer.lastName || !newCustomer.phone}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Client */}
      {editingCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier le client</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prénom *</label>
                  <input
                    type="text"
                    value={editingCustomer.firstName}
                    onChange={(e) => setEditingCustomer({...editingCustomer, firstName: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nom *</label>
                  <input
                    type="text"
                    value={editingCustomer.lastName}
                    onChange={(e) => setEditingCustomer({...editingCustomer, lastName: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Téléphone *</label>
                <input
                  type="text"
                  value={editingCustomer.phone}
                  onChange={(e) => setEditingCustomer({...editingCustomer, phone: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (optionnel)</label>
                <input
                  type="email"
                  value={editingCustomer.email}
                  onChange={(e) => setEditingCustomer({...editingCustomer, email: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Adresse (optionnel)</label>
                <input
                  type="text"
                  value={editingCustomer.address}
                  onChange={(e) => setEditingCustomer({...editingCustomer, address: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Statut</label>
                  <select
                    value={editingCustomer.status}
                    onChange={(e) => setEditingCustomer({...editingCustomer, status: e.target.value as 'new' | 'regular'})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="new">Nouveau</option>
                    <option value="regular">Régulier</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={editingCustomer.whatsappOffersEnabled}
                      onChange={(e) => setEditingCustomer({...editingCustomer, whatsappOffersEnabled: e.target.checked})}
                    />
                    <span className="text-sm">Offres WhatsApp</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingCustomer(null)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveCustomer}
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
}