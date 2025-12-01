import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Percent,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Gift
} from 'lucide-react';
import { api } from '@/services/api';
import { Promotion, Product } from '@/types';

interface PromotionsTabProps {
  displaySuccessToast: (message: string) => void;
}

export function PromotionsTab({ displaySuccessToast }: PromotionsTabProps) {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [addPromotionModal, setAddPromotionModal] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [newPromotion, setNewPromotion] = useState<Partial<Promotion>>({
    name: '',
    description: '',
    type: 'global',
    discountType: 'percentage',
    discountValue: 0,
    startDate: '',
    endDate: '',
    active: true,
    minimumOrder: 0,
    usageLimit: 0,
    usageCount: 0
  });

  // Charger les données au montage
  React.useEffect(() => {
    loadPromotions();
    loadProducts();
  }, []);

  const loadPromotions = async () => {
    try {
      const promotionsData = await api.getPromotions();
      setPromotions(promotionsData.data as Promotion[] || []);
    } catch (error) {
      console.error('Erreur lors du chargement des promotions:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const productsData = await api.getProducts();
      setProducts(productsData.data as Product[] || []);
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
    }
  };

  const handleAddPromotion = async () => {
    if (!newPromotion.name || !newPromotion.startDate || !newPromotion.endDate) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      const promotionToAdd: Promotion = {
        id: `promo-${Date.now()}`,
        name: newPromotion.name,
        description: newPromotion.description || '',
        type: newPromotion.type || 'global',
        discountType: newPromotion.discountType || 'percentage',
        discountValue: newPromotion.discountValue || 0,
        startDate: newPromotion.startDate,
        endDate: newPromotion.endDate,
        active: newPromotion.active || true,
        minimumOrder: newPromotion.minimumOrder || 0,
        usageLimit: newPromotion.usageLimit || 0,
        usageCount: 0
        // createdAt n'existe pas dans le type Promotion, on l'omet
      };

      await api.createPromotion(promotionToAdd);
      await loadPromotions();
      displaySuccessToast(`Promotion "${promotionToAdd.name}" ajoutée avec succès`);
      setAddPromotionModal(false);
      resetNewPromotion();
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la promotion:', error);
    }
  };

  const handleSavePromotion = async () => {
    if (!editingPromotion) return;

    try {
      await api.updatePromotion(editingPromotion.id, editingPromotion);
      await loadPromotions();
      displaySuccessToast(`Promotion "${editingPromotion.name}" modifiée avec succès`);
      setEditingPromotion(null);
    } catch (error) {
      console.error('Erreur lors de la modification de la promotion:', error);
    }
  };

  const handleDeletePromotion = async (promotionId: string, promotionName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la promotion "${promotionName}" ?`)) return;

    try {
      await api.deletePromotion(promotionId);
      await loadPromotions();
      displaySuccessToast(`Promotion "${promotionName}" supprimée avec succès`);
    } catch (error) {
      console.error('Erreur lors de la suppression de la promotion:', error);
    }
  };

  const handleTogglePromotionStatus = async (promotionId: string, currentStatus: boolean) => {
    try {
      await api.updatePromotion(promotionId, { active: !currentStatus });
      await loadPromotions();
      displaySuccessToast(`Promotion ${!currentStatus ? 'activée' : 'désactivée'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la promotion:', error);
    }
  };

  const resetNewPromotion = () => {
    setNewPromotion({
      name: '',
      description: '',
      type: 'global',
      discountType: 'percentage',
      discountValue: 0,
      startDate: '',
      endDate: '',
      active: true,
      // applicableProducts n'existe pas dans le type Promotion
      minimumOrder: 0,
      usageLimit: 0,
      usageCount: 0
    });
  };

  const isPromotionActive = (promotion: Promotion) => {
    const now = new Date();
    const start = new Date(promotion.startDate);
    const end = new Date(promotion.endDate);
    return promotion.active && now >= start && now <= end;
  };

  const getPromotionStatus = (promotion: Promotion) => {
    const now = new Date();
    const start = new Date(promotion.startDate);
    const end = new Date(promotion.endDate);

    if (!promotion.active) return { status: 'inactive', label: 'Inactive', color: 'bg-gray-100 text-gray-800' };
    if (now < start) return { status: 'scheduled', label: 'Programmée', color: 'bg-blue-100 text-blue-800' };
    if (now > end) return { status: 'expired', label: 'Expirée', color: 'bg-red-100 text-red-800' };
    return { status: 'active', label: 'Active', color: 'bg-green-100 text-green-800' };
  };

  return (
    <div className="space-y-6">
      {/* Statistiques promotions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-green-600">{promotions.filter(p => isPromotionActive(p)).length}</div>
          <div className="text-sm text-muted-foreground">Promotions actives</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-blue-600">{promotions.filter(p => getPromotionStatus(p).status === 'scheduled').length}</div>
          <div className="text-sm text-muted-foreground">Programmées</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-orange-600">{promotions.filter(p => getPromotionStatus(p).status === 'expired').length}</div>
          <div className="text-sm text-muted-foreground">Expirées</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-purple-600">{promotions.reduce((sum, p) => sum + (p.usageCount || 0), 0)}</div>
          <div className="text-sm text-muted-foreground">Utilisations totales</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des promotions</h2>
          <button
            onClick={() => setAddPromotionModal(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2 inline" />
            Nouvelle promotion
          </button>
        </div>

        {/* Liste des promotions */}
        <div className="bg-card rounded-lg border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold">Promotions</h3>
          </div>
          <div className="divide-y divide-border">
            {promotions.map((promotion) => {
              const status = getPromotionStatus(promotion);
              return (
                <div key={promotion.id} className="p-4 hover:bg-muted/50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Gift className="h-5 w-5 text-purple-500" />
                        <h4 className="font-semibold">{promotion.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground mb-2">{promotion.description}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Réduction:</span>
                          <p className="text-muted-foreground">
                            {promotion.discountType === 'percentage'
                              ? `${promotion.discountValue}%`
                              : `${promotion.discountValue} FCFA`
                            }
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Début:</span>
                          <p className="text-muted-foreground">
                            {new Date(promotion.startDate).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Fin:</span>
                          <p className="text-muted-foreground">
                            {new Date(promotion.endDate).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Utilisations:</span>
                          <p className="text-muted-foreground">
                            {promotion.usageCount || 0}
                            {promotion.usageLimit > 0 && ` / ${promotion.usageLimit}`}
                          </p>
                        </div>
                      </div>

                      {promotion.minimumOrder > 0 && (
                        <div className="mt-2">
                          <span className="text-sm font-medium">Commande minimum:</span>
                          <span className="text-sm text-muted-foreground ml-2">
                            {promotion.minimumOrder} FCFA
                          </span>
                        </div>
                      )}

                      {/* Les promotions n'ont pas de produits applicables dans le type actuel */}
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleTogglePromotionStatus(promotion.id, promotion.active)}
                        className={`px-3 py-1 rounded text-xs ${
                          promotion.active
                            ? 'bg-red-100 text-red-800 hover:bg-red-200'
                            : 'bg-green-100 text-green-800 hover:bg-green-200'
                        }`}
                      >
                        {promotion.active ? 'Désactiver' : 'Activer'}
                      </button>
                      <button
                        onClick={() => setEditingPromotion(promotion)}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs hover:bg-blue-200"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDeletePromotion(promotion.id, promotion.name)}
                        className="px-3 py-1 bg-red-100 text-red-800 rounded text-xs hover:bg-red-200"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {promotions.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune promotion créée</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Ajouter Promotion */}
      {addPromotionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Créer une promotion</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la promotion *</label>
                <input
                  type="text"
                  value={newPromotion.name}
                  onChange={(e) => setNewPromotion({...newPromotion, name: e.target.value})}
                  placeholder="Promotion été 2024"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={newPromotion.description}
                  onChange={(e) => setNewPromotion({...newPromotion, description: e.target.value})}
                  placeholder="Description de la promotion..."
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type de réduction</label>
                  <select
                    value={newPromotion.discountType}
                    onChange={(e) => setNewPromotion({...newPromotion, discountType: e.target.value as 'percentage' | 'fixed'})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="percentage">Pourcentage</option>
                    <option value="fixed">Montant fixe</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Valeur {newPromotion.discountType === 'percentage' ? '(%)' : '(FCFA)'}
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date de début *</label>
                  <input
                    type="datetime-local"
                    value={newPromotion.startDate}
                    onChange={(e) => setNewPromotion({...newPromotion, startDate: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Date de fin *</label>
                  <input
                    type="datetime-local"
                    value={newPromotion.endDate}
                    onChange={(e) => setNewPromotion({...newPromotion, endDate: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Commande minimum (FCFA)</label>
                  <input
                    type="number"
                    value={newPromotion.minimumOrder}
                    onChange={(e) => setNewPromotion({...newPromotion, minimumOrder: parseInt(e.target.value) || 0})}
                    placeholder="5000"
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Limite d'utilisation</label>
                  <input
                    type="number"
                    value={newPromotion.usageLimit}
                    onChange={(e) => setNewPromotion({...newPromotion, usageLimit: parseInt(e.target.value) || 0})}
                    placeholder="100"
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                  />
                  <p className="text-xs text-muted-foreground mt-1">0 = illimité</p>
                </div>
              </div>

              {/* Les promotions n'ont pas de produits applicables dans le type actuel */}

              <div className="flex items-center space-x-4">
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

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddPromotionModal(false);
                  resetNewPromotion();
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddPromotion}
                disabled={!newPromotion.name || !newPromotion.startDate || !newPromotion.endDate}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Promotion */}
      {editingPromotion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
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
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={editingPromotion.description}
                  onChange={(e) => setEditingPromotion({...editingPromotion, description: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type de réduction</label>
                  <select
                    value={editingPromotion.discountType}
                    onChange={(e) => setEditingPromotion({...editingPromotion, discountType: e.target.value as 'percentage' | 'fixed'})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="percentage">Pourcentage</option>
                    <option value="fixed">Montant fixe</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Valeur {editingPromotion.discountType === 'percentage' ? '(%)' : '(FCFA)'}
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date de début *</label>
                  <input
                    type="datetime-local"
                    value={editingPromotion.startDate}
                    onChange={(e) => setEditingPromotion({...editingPromotion, startDate: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Date de fin *</label>
                  <input
                    type="datetime-local"
                    value={editingPromotion.endDate}
                    onChange={(e) => setEditingPromotion({...editingPromotion, endDate: e.target.value})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Commande minimum (FCFA)</label>
                  <input
                    type="number"
                    value={editingPromotion.minimumOrder}
                    onChange={(e) => setEditingPromotion({...editingPromotion, minimumOrder: parseInt(e.target.value) || 0})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Limite d'utilisation</label>
                  <input
                    type="number"
                    value={editingPromotion.usageLimit}
                    onChange={(e) => setEditingPromotion({...editingPromotion, usageLimit: parseInt(e.target.value) || 0})}
                    className="w-full p-2 border border-border rounded-lg"
                    min="0"
                  />
                  <p className="text-xs text-muted-foreground mt-1">0 = illimité</p>
                </div>
              </div>

              {/* Les promotions n'ont pas de produits applicables dans le type actuel */}

              <div className="flex items-center space-x-4">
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
}