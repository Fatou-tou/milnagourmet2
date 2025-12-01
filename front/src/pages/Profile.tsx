import React, { useState, useMemo, useEffect } from 'react';
import { Header } from '@/components/Layout/Header';
import { Footer } from '@/components/Layout/Footer';
import { ScrollToTop } from '@/components/Layout/ScrollToTop';
import { useApp } from '@/contexts/useApp';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { User, Edit, Trash2, ShoppingBag, Calendar, MapPin, Phone, Mail, AlertTriangle, CheckCircle, XCircle, Search, Filter, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DeliveryZone, AuthUser, Order } from '@/types';
import { deliveryZoneService } from '@/services/deliveryZone';
import { api, authService } from '@/services/api';

const Profile = () => {
  const { state, dispatch } = useApp();
  const { isAuthenticated, isLoading, updateUser } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [editForm, setEditForm] = useState({
    name: state.user?.nomComplet || '',
    phone: state.user?.telephone || '',
    deliveryZoneId: state.user?.zoneLivraison || '',
    currentPassword: '',
    password: '',
    confirmPassword: ''
  });

  // États pour les filtres des commandes
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'delivered' | 'preparing' | 'ready' | 'confirmed'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'week' | 'month' | '3months'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'total'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Filtrage et tri des commandes
  const filteredAndSortedOrders = useMemo(() => {
    if (!userOrders) return [];

    return userOrders
      .filter(order => {
        // Filtre recherche
        if (searchTerm && !order.id.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }

        // Filtre statut
        if (statusFilter !== 'all' && order.status !== statusFilter) {
          return false;
        }

        // Filtre date
        if (dateFilter !== 'all') {
          const orderDate = new Date(order.createdAt);
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          switch (dateFilter) {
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
            case '3months': {
              const threeMonthsAgo = new Date(today);
              threeMonthsAgo.setMonth(today.getMonth() - 3);
              if (orderDate < threeMonthsAgo) return false;
              break;
            }
          }
        }

        return true;
      })
      .sort((a, b) => {
        let aValue: number;
        let bValue: number;

        switch (sortBy) {
          case 'date':
            aValue = new Date(a.createdAt).getTime();
            bValue = new Date(b.createdAt).getTime();
            break;
          case 'total':
            aValue = a.total;
            bValue = b.total;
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
  }, [userOrders, searchTerm, statusFilter, dateFilter, sortBy, sortOrder]);

  // Fetch delivery zones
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

  // Fetch user orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (!isAuthenticated) return;

      setOrdersLoading(true);
      try {
        const response = await api.getOrders();
        setUserOrders(response.data as Order[] || []);
      } catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
        setUserOrders([]);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated]);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleEdit = () => {
    const zone = deliveryZones.find(z => z.name === state.user?.zoneLivraison);
    const deliveryZoneId = zone ? zone.id : state.user?.zoneLivraison || '';

    setIsEditing(true);
    setEditForm({
      name: state.user?.nomComplet || '',
      phone: state.user?.telephone || '',
      deliveryZoneId: deliveryZoneId,
      currentPassword: '',
      password: '',
      confirmPassword: ''
    });
  };

  const validatePassword = (password: string): string => {
    if (password && password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    return '';
  };

  const validateConfirmPassword = (password: string, confirmPassword: string): string => {
    if (password && !confirmPassword) return 'La confirmation du mot de passe est obligatoire';
    if (password && password !== confirmPassword) return 'Les mots de passe ne correspondent pas';
    return '';
  };

  const handleSave = async () => {
    if (!state.user) return;

    // Validation des mots de passe si fournis
    if (editForm.password) {
      if (!editForm.currentPassword) {
        dispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'error',
            message: 'L\'ancien mot de passe est requis pour changer de mot de passe',
            avatar: '/src/assets/milna-owner.jpg'
          }
        });
        return;
      }

      const passwordError = validatePassword(editForm.password);
      if (passwordError) {
        dispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'error',
            message: passwordError,
            avatar: '/src/assets/milna-owner.jpg'
          }
        });
        return;
      }

      const confirmError = validateConfirmPassword(editForm.password, editForm.confirmPassword);
      if (confirmError) {
        dispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'error',
            message: confirmError,
            avatar: '/src/assets/milna-owner.jpg'
          }
        });
        return;
      }
    }

    try {
      // Préparer les données pour l'API
      const updateData: {
        nom: string;
        telephone: string;
        deliveryZoneId: string;
        motDePasse?: string;
        ancienMotDePasse?: string;
      } = {
        nom: editForm.name,
        telephone: editForm.phone,
        deliveryZoneId: editForm.deliveryZoneId
      };

      if (editForm.password) {
        updateData.motDePasse = editForm.password;
        updateData.ancienMotDePasse = editForm.currentPassword;
      }

      const response = await api.put('/api/auth/profile', updateData);

      // The response data is AuthUser
      const userData = response.data as AuthUser;

      // Update AppContext with the new user data
      dispatch({ type: 'SET_USER', payload: userData });

      // Also update AuthContext to keep both contexts synchronized
      updateUser(userData);

      setIsEditing(false);

      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: 'Informations mises à jour avec succès !',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    } catch (error: unknown) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: error instanceof Error ? error.message : 'Erreur lors de la mise à jour du profil',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    try {
      await authService.deleteAccount();

      // Clear state
      dispatch({ type: 'SET_USER', payload: null });
      dispatch({ type: 'CLEAR_CART' });

      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: 'Votre compte a été supprimé. À bientôt !',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });

      navigate('/');
    } catch (error: unknown) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: error instanceof Error ? error.message : 'Erreur lors de la suppression du compte',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'preparing': return <ShoppingBag className="h-4 w-4" />;
      case 'ready': return <AlertTriangle className="h-4 w-4" />;
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };
                          //TODO: refaire la logique commande dans profil


  const formatDate = (date: string | Date) => {
    if (!date) return 'Date inconnue';

    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return 'Date invalide';

    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Mon Profil</h1>
            <p className="text-muted-foreground">Gérez vos informations et consultez votre historique</p>
          </div>

          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile" className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span>Profil</span>
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center space-x-2">
                <ShoppingBag className="h-4 w-4" />
                <span>Commandes</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center space-x-2">
                <Edit className="h-4 w-4" />
                <span>Paramètres</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Informations personnelles</span>
                  </CardTitle>
                  <CardDescription>
                    Vos informations de compte et coordonnées
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!isEditing ? (
                    // Display mode
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
                          <User className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm text-muted-foreground">Nom complet</p>
                            <p className="font-medium">{state.user?.nomComplet || ''}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
                          <Phone className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm text-muted-foreground">Téléphone</p>
                            <p className="font-medium">{state.user?.telephone || ''}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
                          <MapPin className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm text-muted-foreground">Zone de livraison</p>
                            <p className="font-medium">{state.user?.zoneLivraison || 'Non spécifiée'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 p-4 bg-primary/5 rounded-lg">
                        <Calendar className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-sm text-muted-foreground">Membre depuis</p>
                          <p className="font-medium">
                            {new Intl.DateTimeFormat('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            }).format(new Date(state.user?.createdAt || Date.now()))}
                          </p>
                        </div>
                      </div>

                      <Button onClick={handleEdit} className="w-full sm:w-auto">
                        <Edit className="h-4 w-4 mr-2" />
                        Modifier mes informations
                      </Button>
                    </div>
                  ) : (
                    // Edit mode
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Nom complet</Label>
                          <Input
                            id="name"
                            value={editForm.name}
                            onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Votre nom complet"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone">Téléphone</Label>
                          <Input
                            id="phone"
                            value={editForm.phone}
                            onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                            placeholder="Votre numéro de téléphone"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="deliveryZone">Zone de livraison</Label>
                          <Select
                            value={editForm.deliveryZoneId}
                            onValueChange={(value) => setEditForm(prev => ({ ...prev, deliveryZoneId: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionnez une zone de livraison" />
                            </SelectTrigger>
                            <SelectContent>
                              {deliveryZones.map((zone) => (
                                <SelectItem key={zone.id} value={zone.id}>
                                  {zone.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Ancien mot de passe</Label>
                          <Input
                            id="currentPassword"
                            type="password"
                            value={editForm.currentPassword || ''}
                            onChange={(e) => setEditForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                            placeholder="Votre mot de passe actuel"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="password">Nouveau mot de passe</Label>
                          <Input
                            id="password"
                            type="password"
                            value={editForm.password}
                            onChange={(e) => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                            placeholder="Laissez vide pour ne pas changer"
                          />
                        </div>
                      </div>

                      <div className="flex space-x-3">
                        <Button onClick={handleSave} className="flex-1 sm:flex-none">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Sauvegarder
                        </Button>
                        <Button variant="outline" onClick={handleCancel} className="flex-1 sm:flex-none">
                          <XCircle className="h-4 w-4 mr-2" />
                          Annuler
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <ShoppingBag className="h-5 w-5" />
                    <span>Historique des commandes</span>
                  </CardTitle>
                  <CardDescription>
                    Toutes vos commandes passées chez Milna Gourmet
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Filtres avancés */}
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      {/* Recherche */}
                      <div>
                        <Label className="text-sm font-medium mb-1 flex items-center">
                          <Search className="h-4 w-4 mr-1" />
                          Rechercher
                        </Label>
                        <Input
                          placeholder="ID commande..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="h-9"
                        />
                      </div>

                      {/* Statut */}
                      <div>
                        <Label className="text-sm font-medium mb-1 flex items-center">
                          <Filter className="h-4 w-4 mr-1" />
                          Statut
                        </Label>
                        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'all' | 'delivered' | 'preparing' | 'ready' | 'confirmed')}>
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Tous</SelectItem>
                            <SelectItem value="delivered">Livrées</SelectItem>
                            <SelectItem value="preparing">En préparation</SelectItem>
                            <SelectItem value="ready">Prêtes</SelectItem>
                            <SelectItem value="confirmed">Confirmées</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Période */}
                      <div>
                        <Label className="text-sm font-medium mb-1 flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Période
                        </Label>
                        <Select value={dateFilter} onValueChange={(value) => setDateFilter(value as 'all' | 'week' | 'month' | '3months')}>
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Toutes</SelectItem>
                            <SelectItem value="week">Cette semaine</SelectItem>
                            <SelectItem value="month">Ce mois</SelectItem>
                            <SelectItem value="3months">3 derniers mois</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Tri */}
                      <div>
                        <Label className="text-sm font-medium mb-1">Trier par</Label>
                        <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'date' | 'total')}>
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="date">Date</SelectItem>
                            <SelectItem value="total">Montant</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Ordre */}
                      <div>
                        <Label className="text-sm font-medium mb-1">Ordre</Label>
                        <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as 'asc' | 'desc')}>
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="desc">Récent d'abord</SelectItem>
                            <SelectItem value="asc">Ancien d'abord</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Bouton réinitialiser */}
                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('all');
                          setDateFilter('all');
                          setSortBy('date');
                          setSortOrder('desc');
                        }}
                        className="flex items-center space-x-2"
                      >
                        <RefreshCw className="h-4 w-4" />
                        <span>Réinitialiser</span>
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        {filteredAndSortedOrders.length} commande{filteredAndSortedOrders.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {filteredAndSortedOrders && filteredAndSortedOrders.length > 0 ? (
                    <div className="space-y-4">
                      {filteredAndSortedOrders.map((order) => (
                        <Card key={order.id} className="border-l-4 border-l-primary">
                          <CardContent className="p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                              <div className="flex items-center space-x-3 mb-2 sm:mb-0">
                                <Badge className={getStatusColor(order.status)}>
                                  {getStatusIcon(order.status)}
                                  <span className="ml-1 capitalize">{order.status}</span>
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  #{order.id.slice(-8)}
                                </span>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-primary">{order.total} FCFA</p>
                                <p className="text-sm text-muted-foreground">
                                  {formatDate(order.createdAt)}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <p className="text-sm font-medium">Articles commandés :</p>
                              {order.items.filter(Boolean).map((item, index) => (
                                <div key={index} className="flex items-center justify-between text-sm bg-muted/30 p-2 rounded">
                                  <div className="flex items-center space-x-2">
                                    {item?.image && (
                                      <img
                                        src={item.image}
                                        alt={item?.name}
                                        className="w-8 h-8 object-cover rounded"
                                      />
                                    )}
                                    <span>{item?.name || 'Article'}</span>
                                    <span className="text-muted-foreground">×{item.quantity}</span>
                                  </div>
                                  <span className="font-medium">{(item?.price || 0) * (item?.quantity || 0)} FCFA</span>
                                </div>
                              ))}
                            </div>

                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Aucune commande</h3>
                      <p className="text-muted-foreground mb-4">
                        Vous n'avez pas encore passé de commande chez nous.
                      </p>
                      <Button onClick={() => navigate('/')}>
                        Découvrir nos produits
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <Card className="border-destructive/20">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-destructive">
                    <Trash2 className="h-5 w-5" />
                    <span>Suppression du compte</span>
                  </CardTitle>
                  <CardDescription>
                    Cette action est irréversible. Toutes vos données seront supprimées définitivement.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <h4 className="font-semibold text-destructive mb-2">Attention !</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Toutes vos informations personnelles seront supprimées</li>
                        <li>• Votre historique de commandes sera perdu</li>
                        <li>• Vous ne pourrez plus accéder à votre compte</li>
                        <li>• Cette action ne peut pas être annulée</li>
                      </ul>
                    </div>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer mon compte
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action supprimera définitivement votre compte et toutes vos données.
                            Cette action ne peut pas être annulée.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteAccount}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Supprimer définitivement
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Profile;