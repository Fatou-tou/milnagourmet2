import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, Mail, Phone, MapPin, Calendar, Package, Trash2, Edit3, Save, AlertTriangle } from 'lucide-react';
import { useApp } from '@/contexts/useApp';
import { cn } from '@/lib/utils';
import { User, Order, CartItem, DeliveryZone } from '@/types';
import { deliveryZoneService } from '@/services/deliveryZone';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'profile' | 'orders' | 'settings';

interface EditableUserData {
  name: string;
  phone: string;
  deliveryZoneId: string;
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { state, dispatch } = useApp();
  const { user } = state;
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [editData, setEditData] = useState<EditableUserData>({
    name: user?.name || '',
    phone: user?.phone || '',
    deliveryZoneId: user?.deliveryZoneId || '',
    currentPassword: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const fetchDeliveryZones = async () => {
      try {
        const zones = await deliveryZoneService.getAllActive();
        setDeliveryZones(zones);
      } catch (error) {
        console.error('Erreur lors du chargement des zones de livraison:', error);
        setDeliveryZones([]);
      }
    };

    fetchDeliveryZones();
  }, []);

  if (!isOpen || !user) return null;

  const validatePassword = (password: string): string => {
    if (password && password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    return '';
  };

  const validateConfirmPassword = (password: string, confirmPassword: string): string => {
    if (password && !confirmPassword) return 'La confirmation du mot de passe est obligatoire';
    if (password && password !== confirmPassword) return 'Les mots de passe ne correspondent pas';
    return '';
  };

  const handleSaveProfile = async () => {
    // Validation des champs principaux
    if (!editData.name.trim() || !editData.phone.trim() || !editData.deliveryZoneId) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Tous les champs sont requis'
        }
      });
      return;
    }

    // Validation des mots de passe si fournis
    if (editData.password) {
      if (!editData.currentPassword) {
        dispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'error',
            message: 'L\'ancien mot de passe est requis pour changer de mot de passe'
          }
        });
        return;
      }

      const passwordError = validatePassword(editData.password);
      if (passwordError) {
        dispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'error',
            message: passwordError
          }
        });
        return;
      }

      const confirmError = validateConfirmPassword(editData.password, editData.confirmPassword);
      if (confirmError) {
        dispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'error',
            message: confirmError
          }
        });
        return;
      }
    }

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

      // Préparer les données pour l'API
      const updateData: {
        nom: string;
        telephone: string;
        deliveryZoneId: string;
        motDePasse?: string;
        ancienMotDePasse?: string;
      } = {
        nom: editData.name.trim(),
        telephone: editData.phone.trim(),
        deliveryZoneId: editData.deliveryZoneId
      };

      if (editData.password) {
        updateData.motDePasse = editData.password;
        updateData.ancienMotDePasse = editData.currentPassword;
      }

      const response = await fetch(`${apiUrl}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // TODO: Add authorization header if needed
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la mise à jour du profil');
      }

      // Update state with the response data
      dispatch({ type: 'SET_USER', payload: data.data });
      setIsEditing(false);

      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: 'Vos informations ont été sauvegardées avec succès'
        }
      });
    } catch (error: unknown) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: error instanceof Error ? error.message : 'Erreur lors de la mise à jour du profil'
        }
      });
    }
  };

  const handleDeleteAccount = () => {
    // Supprimer l'utilisateur du localStorage
    const existingUsers: User[] = JSON.parse(localStorage.getItem('milna-users') || '[]');
    const filteredUsers = existingUsers.filter((u: User) => u.id !== user.id);
    localStorage.setItem('milna-users', JSON.stringify(filteredUsers));

    // Déconnecter l'utilisateur
    dispatch({ type: 'SET_USER', payload: null });
    
    dispatch({
      type: 'ADD_TOAST',
      payload: {
        id: Date.now().toString(),
        type: 'success',
        message: 'Votre compte a été supprimé avec succès'
      }
    });

    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return `${price.toLocaleString('fr-FR')}F`;
  };

  const tabs = [
    { id: 'profile' as TabType, label: 'Profil', icon: UserIcon },
    { id: 'orders' as TabType, label: 'Commandes', icon: Package },
    { id: 'settings' as TabType, label: 'Paramètres', icon: Edit3 }
  ];

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-background rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden border border-border">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
                <UserIcon className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Mon Profil</h2>
                <p className="text-muted-foreground">Gérez votre compte Milna Gourmet</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex-1 flex items-center justify-center space-x-2 py-4 px-6 transition-colors',
                    activeTab === tab.id
                      ? 'border-b-2 border-primary text-primary bg-primary/5'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Informations personnelles</h3>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center space-x-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    >
                      <Edit3 className="h-4 w-4" />
                      <span>Modifier</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditData({
                            name: user.name,
                            phone: user.phone,
                            deliveryZoneId: user.deliveryZoneId,
                            currentPassword: '',
                            password: '',
                            confirmPassword: ''
                          });
                        }}
                        className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg transition-colors"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                      >
                        <Save className="h-4 w-4" />
                        <span>Sauvegarder</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nom complet</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    ) : (
                      <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                        <UserIcon className="h-4 w-4 text-muted-foreground" />
                        <span>{user.name}</span>
                      </div>
                    )}
                  </div>


                  <div className="space-y-2">
                    <label className="text-sm font-medium">Téléphone</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editData.phone}
                        onChange={(e) => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    ) : (
                      <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{user.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Zone de livraison</label>
                    {isEditing ? (
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <select
                          value={editData.deliveryZoneId}
                          onChange={(e) => setEditData(prev => ({ ...prev, deliveryZoneId: e.target.value }))}
                          className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">Sélectionnez une zone de livraison</option>
                          {deliveryZones.map((zone) => (
                            <option key={zone.id} value={zone.id}>
                              {zone.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{deliveryZones.find(z => z.id === user.deliveryZoneId)?.name || 'Non spécifiée'}</span>
                      </div>
                    )}
                  </div>

                  {isEditing && (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Ancien mot de passe</label>
                        <input
                          type="password"
                          value={editData.currentPassword}
                          onChange={(e) => setEditData(prev => ({ ...prev, currentPassword: e.target.value }))}
                          className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Votre mot de passe actuel"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Nouveau mot de passe</label>
                        <input
                          type="password"
                          value={editData.password}
                          onChange={(e) => setEditData(prev => ({ ...prev, password: e.target.value }))}
                          className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Laissez vide pour ne pas changer"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Confirmer le mot de passe</label>
                        <input
                          type="password"
                          value={editData.confirmPassword}
                          onChange={(e) => setEditData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Confirmer le nouveau mot de passe"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Membre depuis</label>
                    <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{formatDate(user.createdAt as string)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Historique des commandes</h3>
                
                {user.orders && user.orders.length > 0 ? (
                  <div className="space-y-4">
                    {user.orders.map((order: Order) => (
                      <div key={order.id} className="border border-border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">Commande #{order.id}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(order.date)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">{formatPrice(order.total)}</p>
                            <span className={cn(
                              'inline-block px-2 py-1 rounded-full text-xs font-medium',
                              order.status === 'delivered' && 'bg-green-100 text-green-800',
                              order.status === 'pending' && 'bg-yellow-100 text-yellow-800',
                              order.status === 'cancelled' && 'bg-red-100 text-red-800'
                            )}>
                              {order.status === 'delivered' && 'Livrée'}
                              {order.status === 'pending' && 'En cours'}
                              {order.status === 'cancelled' && 'Annulée'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {order.items.map((item: CartItem, index: number) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <span>{item.name}</span>
                              <span>{item.quantity}x {formatPrice(item.price)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h4 className="text-lg font-semibold mb-2">Aucune commande</h4>
                    <p className="text-muted-foreground">
                      Vous n'avez pas encore passé de commande.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Paramètres du compte</h3>
                
                <div className="space-y-4">
                  <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-red-900">Zone de danger</h4>
                        <p className="text-sm text-red-700 mt-1">
                          La suppression de votre compte est irréversible. Toutes vos données seront perdues.
                        </p>
                        
                        {!showDeleteConfirm ? (
                          <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            Supprimer mon compte
                          </button>
                        ) : (
                          <div className="mt-3 space-y-3">
                            <p className="text-sm font-medium text-red-900">
                              Êtes-vous sûr de vouloir supprimer votre compte ?
                            </p>
                            <div className="flex space-x-2">
                              <button
                                onClick={handleDeleteAccount}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                              >
                                <Trash2 className="h-4 w-4" />
                                <span>Oui, supprimer</span>
                              </button>
                              <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                              >
                                Annuler
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

