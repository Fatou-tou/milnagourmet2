import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, Phone, MapPin, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useApp } from '@/contexts/useApp';
import { cn } from '@/lib/utils';
import { DeliveryZone } from '@/types';
import { deliveryZoneService } from '@/services/deliveryZone';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

type AuthMode = 'login' | 'register';

interface FormData {
  password: string;
  confirmPassword: string;
  nomComplet: string;
  telephone: string;
  zoneLivraison: string;
}

export function AuthModal({ isOpen, onClose, initialMode = 'login' }: AuthModalProps) {
   const { login, register, user: authUser } = useAuth();
   const { dispatch } = useApp();
   const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [globalError, setGlobalError] = useState<string>('');
  const [formData, setFormData] = useState<FormData>({
    password: '',
    confirmPassword: '',
    nomComplet: '',
    telephone: '',
    zoneLivraison: ''
  });

  useEffect(() => {
    setMode(initialMode);
    resetForm();
  }, [initialMode]);

  useEffect(() => {
    const fetchDeliveryZones = async () => {
      try {
        const zones = await deliveryZoneService.getAllActive();
        setDeliveryZones(zones);
      } catch (error) {
        console.error('Erreur lors du chargement des zones de livraison:', error);
        // Fallback to empty array if API fails
        setDeliveryZones([]);
      }
    };

    fetchDeliveryZones();
  }, []);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setFieldErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validatePhone = (phone: string): string => {
    if (!phone.trim()) return 'Le N° de téléphone est obligatoire';
    if (!/^[+]?[\d\s-()]+$/.test(phone)) return 'Ce format est invalide';
    return '';
  };

  const validatePassword = (password: string): string => {
    if (!password.trim()) return 'Le mot de passe est obligatoire';
    if (password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    return '';
  };

  const validateConfirmPassword = (password: string, confirmPassword: string): string => {
    if (!confirmPassword.trim()) return 'La confirmation du mot de passe est obligatoire';
    if (password !== confirmPassword) return 'Les mots de passe ne correspondent pas';
    return '';
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    if (mode === 'login') {
      const phoneError = validatePhone(formData.telephone);
      if (phoneError) errors.telephone = phoneError;

      const passwordError = validatePassword(formData.password);
      if (passwordError) errors.password = passwordError;
    } else { // register
      if (!formData.nomComplet.trim()) {
        errors.nomComplet = 'Le nom complet est obligatoire';
      }

      const phoneError = validatePhone(formData.telephone);
      if (phoneError) errors.telephone = phoneError;

      if (!formData.zoneLivraison) {
        errors.zoneLivraison = 'La zone de livraison est obligatoire';
      }

      const passwordError = validatePassword(formData.password);
      if (passwordError) errors.password = passwordError;

      const confirmError = validateConfirmPassword(formData.password, formData.confirmPassword);
      if (confirmError) errors.confirmPassword = confirmError;
    }

    setFieldErrors(errors);
    setGlobalError('');
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setGlobalError('');

    try {
       let response;
       if (mode === 'register') {
         response = await register({
           telephone: formData.telephone,
           nomComplet: formData.nomComplet,
           zoneLivraison: formData.zoneLivraison,
           password: formData.password,
           confirmPassword: formData.confirmPassword
         });
       } else {
         // Récupérer le panier guest depuis le localStorage
         const guestCart = localStorage.getItem('milna-cart');
         let parsedGuestCart = undefined;
         if (guestCart) {
           try {
             const cartData = JSON.parse(guestCart);
             // Si le panier est stocké comme objet avec items, extraire le tableau items
             parsedGuestCart = Array.isArray(cartData) ? cartData : cartData.items || [];
           } catch (error) {
             console.warn('Erreur lors du parsing du panier guest:', error);
           }
         }

         response = await login({
           telephone: formData.telephone,
           password: formData.password,
           guestCart: parsedGuestCart
         });
       }

       // Mettre à jour l'AppContext avec les informations utilisateur
       if (response?.data?.user) {
         dispatch({
           type: 'SET_USER',
           payload: response.data.user
         });

         // Si c'était une connexion (pas une inscription), charger le panier fusionné depuis le backend
         if (mode === 'login') {
           try {
             const { cartService } = await import('@/services/cart');
             const backendCart = await cartService.getCart();

             if (backendCart) {
               // Convertir le panier backend au format frontend
               const frontendCartItems = backendCart.items.map(item => ({
                 id: item.id.includes('creation') ? item.id : `${item.id}-${Date.now()}`, // Ajouter timestamp pour les produits réguliers
                 name: item.name,
                 price: item.price,
                 quantity: item.quantity,
                 image: item.image,
                 description: item.description
               }));

               // Calculer les totaux
               const { calculateCartTotals, calculateDeliveryFee } = await import('@/contexts/appContextHelpers');
               const deliveryFee = await calculateDeliveryFee(response.data.user);
               const totals = calculateCartTotals(frontendCartItems, deliveryFee);

               // Mettre à jour le panier dans l'AppContext
               dispatch({
                 type: 'SET_USER',
                 payload: response.data.user
               });
               // Remplacer le panier actuel par le panier fusionné
               // D'abord vider le panier actuel
               dispatch({ type: 'CLEAR_CART' });
               // Puis ajouter chaque élément
               frontendCartItems.forEach(item => {
                 dispatch({ type: 'ADD_TO_CART', payload: item });
               });
               // Mettre à jour les frais de livraison
               dispatch({ type: 'UPDATE_DELIVERY_FEE', payload: deliveryFee });

               // Supprimer le panier guest du localStorage
               localStorage.removeItem('milna-cart');
             } else {
               // Supprimer quand même le panier guest du localStorage
               localStorage.removeItem('milna-cart');
             }
           } catch (cartError) {
             console.error('Erreur lors du chargement du panier fusionné:', cartError);
             // En cas d'erreur, vider quand même le panier guest
             localStorage.removeItem('milna-cart');
           }
         }
       }

       onClose();
       resetForm();
    } catch (error: unknown) {
      console.error('Erreur lors de la connexion:', error);
      setGlobalError(error instanceof Error ? error.message : 'Une erreur inattendue s\'est produite');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      password: '',
      confirmPassword: '',
      nomComplet: '',
      telephone: '',
      zoneLivraison: ''
    });
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFieldErrors({});
    setGlobalError('');
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    resetForm();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-background rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-border">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold">
                {mode === 'login' ? 'Connexion' : 'Inscription'}
              </h2>
              <p className="text-muted-foreground">
                {mode === 'login'
                  ? 'Connectez-vous à votre compte'
                  : 'Créez votre compte Milna Gourmet'
                }
              </p>
              {globalError && <p className="text-red-500 text-sm mt-2">{globalError}</p>}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">

            {mode === 'register' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom complet</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={formData.nomComplet}
                    onChange={(e) => handleInputChange('nomComplet', e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre nom complet"
                  />
                </div>
                {fieldErrors.nomComplet && <p className="text-red-500 text-sm">{fieldErrors.nomComplet}</p>}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Téléphone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="tel"
                  value={formData.telephone}
                  onChange={(e) => handleInputChange('telephone', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="+221 XX XXX XX XX"
                />
              </div>
              {fieldErrors.telephone && <p className="text-red-500 text-sm">{fieldErrors.telephone}</p>}
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Zone de livraison</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <select
                    value={formData.zoneLivraison}
                    onChange={(e) => handleInputChange('zoneLivraison', e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Sélectionnez une zone de livraison</option>
                    {deliveryZones.map((zone) => (
                      <option key={zone.id} value={zone.name}>
                        {zone.name}
                      </option>
                    ))}
                  </select>
                </div>
                {fieldErrors.zoneLivraison && <p className="text-red-500 text-sm">{fieldErrors.zoneLivraison}</p>}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-500 text-sm">{fieldErrors.password}</p>}
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Confirmer le mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    className="w-full pl-10 pr-12 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && <p className="text-red-500 text-sm">{fieldErrors.confirmPassword}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                'group relative w-full py-3 px-4 rounded-lg font-semibold transition-all duration-300 transform-gpu overflow-hidden',
                'bg-gradient-to-r from-primary via-secondary to-primary bg-size-200 bg-pos-0 hover:bg-pos-100',
                'text-primary-foreground hover:shadow-xl hover:shadow-primary/25 hover:scale-105 hover:-translate-y-0.5 active:scale-95',
                isLoading && 'opacity-50 cursor-not-allowed',
                'before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/20 before:to-transparent before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-700'
              )}
            >
              <span className="relative z-10 flex items-center justify-center space-x-2">
                {isLoading && (
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                )}
                <span>{isLoading ? 'Chargement...' : (mode === 'login' ? 'Se connecter' : 'Créer mon compte')}</span>
              </span>
              {!isLoading && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              )}
            </button>

            <div className="text-center pt-4">
              <p className="text-muted-foreground">
                {mode === 'login' ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
                <button
                  type="button"
                  onClick={switchMode}
                  className="ml-2 text-primary font-semibold hover:underline"
                >
                  {mode === 'login' ? 'S\'inscrire' : 'Se connecter'}
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

