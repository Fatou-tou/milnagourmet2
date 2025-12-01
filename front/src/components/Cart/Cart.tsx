import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingCart, MessageCircle, Trash2, MapPin } from 'lucide-react';
import { useApp } from '@/contexts/useApp';
import { cn } from '@/lib/utils';
import { sendCartOrderToWhatsApp } from '@/services/whatsapp';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { CustomerInfoModal } from './CustomerInfoModal';
import { deliveryZoneService } from '@/services/deliveryZone';
import { DeliveryZone, User } from '@/types';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Cart({ isOpen, onClose }: CartProps) {
  const { state, dispatch } = useApp();
  const [isOrdering, setIsOrdering] = useState(false);
  const [isCustomerInfoModalOpen, setIsCustomerInfoModalOpen] = useState(false);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone | null>(null);

  useEffect(() => {
    const fetchDeliveryZone = async () => {
      if (state.user?.zoneLivraison) {
        try {
          // Récupérer toutes les zones actives et trouver celle qui correspond au nom
          const zones = await deliveryZoneService.getAllActive();
          const zone = zones.find(z => z.name === state.user.zoneLivraison);
          setDeliveryZone(zone || null);
        } catch (error) {
          console.error('Erreur lors de la récupération de la zone de livraison:', error);
          setDeliveryZone(null);
        }
      } else {
        setDeliveryZone(null);
      }
    };

    fetchDeliveryZone();
  }, [state.user?.zoneLivraison]);

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      dispatch({ type: 'REMOVE_FROM_CART', payload: id });
    } else {
      dispatch({ type: 'UPDATE_CART_QUANTITY', payload: { id, quantity } });
    }
  };

  const removeItem = (id: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: id });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const handleOrder = async () => {
    if (state.cart.items.length === 0) return;

    // Si l'utilisateur n'est pas connecté, ouvrir le modal d'informations client
    if (!state.user) {
      setIsCustomerInfoModalOpen(true);
      return;
    }

    // Si l'utilisateur est connecté, procéder directement
    setIsOrdering(true);
    try {
      // Adapter l'AuthUser au format User attendu par la fonction
      const adaptedUser: User = {
        id: state.user.id,
        name: state.user.nomComplet,
        phone: state.user.telephone,
        deliveryZoneId: deliveryZone?.id || '',
        orders: [],
        createdAt: state.user.createdAt
      };

      await sendCartOrderToWhatsApp(state.cart, adaptedUser);
      dispatch({ type: 'ADD_TOAST', payload: {
        id: Date.now().toString(),
        type: 'success',
        message: 'Commande envoyée ! Votre commande a été ajoutée à votre historique.',
        avatar: '/src/assets/milna-owner.jpg'
      }});

      // L'utilisateur sera mis à jour via les événements du AuthContext si nécessaire

      clearCart();
      onClose();
    } catch (error) {
      dispatch({ type: 'ADD_TOAST', payload: {
        id: Date.now().toString(),
        type: 'error',
        message: 'Impossible d\'envoyer la commande. Veuillez réessayer.',
        avatar: '/src/assets/milna-owner.jpg'
      }});
    } finally {
      setIsOrdering(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 animate-fade-in"
        onClick={onClose}
      />
      
      {/* Cart Panel avec effets 3D */}
      <div className={cn(
        'fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-border z-50',
        'transform-gpu transition-all duration-500 ease-out',
        'shadow-2xl shadow-black/20',
        isOpen ? 'translate-x-0 scale-100' : 'translate-x-full scale-95',
        'backdrop-blur-sm bg-background/95'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-bold">Mon Panier</h2>
            {state.cart.itemCount > 0 && (
              <span className="bg-primary text-primary-foreground text-sm px-2 py-1 rounded-full">
                {state.cart.itemCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-full">
          {state.cart.items.length === 0 ? (
            /* Empty Cart */
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Votre panier est vide</h3>
              <p className="text-muted-foreground mb-6">
                Découvrez nos délicieux yaourts gourmets et ajoutez-les à votre panier !
              </p>
              <button
                onClick={() => {
                  onClose();
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
              >
                Voir le Catalogue
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {state.cart.items.map((item) => (
                  <div key={item.id} className="bg-card rounded-lg p-4 border border-border">
                    <div className="flex items-start space-x-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-foreground truncate">{item.name}</h4>
                        {item.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {item.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-3">
                          <span className="font-bold text-primary">{item.price} FCFA</span>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-muted rounded-full transition-colors"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-8 text-center font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-muted rounded-full transition-colors"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-1 hover:bg-destructive/10 text-destructive rounded-full transition-colors ml-2"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer - Fixed positioning for better visibility */}
              <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border p-4 sm:p-6 space-y-4 shadow-lg">
                {/* Delivery Info for logged-in users */}
                {state.user && (
                  <div className="space-y-2">
                    <div className="flex items-start space-x-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Zone de livraison:</p>
                        <p className="text-muted-foreground">{deliveryZone?.name || 'Non spécifiée'}</p>
                      </div>
                    </div>
                    {state.cart.deliveryFee > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span>Frais de livraison:</span>
                        <span>{state.cart.deliveryFee} FCFA</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Total */}
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-primary">
                    {state.user ? state.cart.totalWithDelivery : state.cart.total} FCFA
                  </span>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={handleOrder}
                    disabled={isOrdering}
                    className={cn(
                      'group relative w-full flex items-center justify-center space-x-2 py-4 px-4 rounded-lg font-semibold transition-all duration-300 transform-gpu overflow-hidden',
                      'bg-gradient-to-r from-primary via-secondary to-primary bg-size-200 bg-pos-0 hover:bg-pos-100',
                      'text-primary-foreground hover:shadow-xl hover:shadow-primary/25 hover:scale-105 hover:-translate-y-0.5 active:scale-95',
                      isOrdering && 'opacity-50 cursor-not-allowed',
                      'before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/20 before:to-transparent before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-700'
                    )}
                  >
                    <FontAwesomeIcon icon={faWhatsapp} className={cn(
                      'h-5 w-5 text-primary-foreground transition-transform duration-300',
                      !isOrdering && 'group-hover:scale-110 group-hover:rotate-12'
                    )} />
                    <span className="relative z-10">{isOrdering ? 'Envoi en cours...' : 'Commander'}</span>
                    {!isOrdering && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-secondary/30 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    )}
                  </button>

                  <button
                    onClick={clearCart}
                    className="w-full py-2 px-4 text-muted-foreground hover:text-destructive transition-colors text-sm"
                  >
                    Vider le panier
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Customer Info Modal */}
      <CustomerInfoModal
        isOpen={isCustomerInfoModalOpen}
        onClose={() => setIsCustomerInfoModalOpen(false)}
      />
    </>
  );
}

