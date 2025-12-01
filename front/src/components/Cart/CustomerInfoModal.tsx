import React, { useState, useEffect } from 'react';
import { X, User, Phone, Send, MapPin } from 'lucide-react';
import { useApp } from '@/contexts/useApp';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { sendOrderToWhatsApp } from '@/services/whatsapp';
import { deliveryZoneService } from '@/services/deliveryZone';
import { DeliveryZone } from '@/types';

interface CustomerInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomerInfoModal({ isOpen, onClose }: CustomerInfoModalProps) {
  const { state, dispatch } = useApp();
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: ''
  });
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingZones, setIsLoadingZones] = useState(false);

  // Fetch delivery zones when modal opens
  useEffect(() => {
    if (isOpen) {
      const fetchDeliveryZones = async () => {
        setIsLoadingZones(true);
        try {
          const zones = await deliveryZoneService.getAllActive();
          setDeliveryZones(zones);
        } catch (error) {
          console.error('Erreur lors du chargement des zones de livraison:', error);
          dispatch({
            type: 'ADD_TOAST',
            payload: {
              id: Date.now().toString(),
              type: 'error',
              message: 'Impossible de charger les zones de livraison.',
              avatar: '/src/assets/milna-owner.jpg'
            }
          });
        } finally {
          setIsLoadingZones(false);
        }
      };

      fetchDeliveryZones();
    }
  }, [isOpen, dispatch]);

  const selectedZone = deliveryZones.find(zone => zone.id === selectedZoneId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerInfo.name || !customerInfo.phone || !selectedZoneId) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Veuillez remplir tous les champs, y compris la zone de livraison.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
      return;
    }

    setIsSending(true);
    try {
      const totalWithDelivery = state.cart.total + (selectedZone?.deliveryFee || 0);
      await sendOrderToWhatsApp(state.cart.items, totalWithDelivery, customerInfo, selectedZone);

      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: 'Commande envoyée avec succès ! Nous vous contacterons bientôt.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });

      // Clear cart after successful order
      dispatch({ type: 'CLEAR_CART' });
      onClose();
    } catch (error) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Erreur lors de l\'envoi de la commande. Veuillez réessayer.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setCustomerInfo(prev => ({ ...prev, [field]: value }));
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
        <div className="bg-background rounded-2xl max-w-md w-full border border-border shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-xl font-bold">Informations de livraison</h2>
              <p className="text-sm text-muted-foreground">
                Renseignez vos coordonnées pour finaliser votre commande
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span>Nom complet</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Votre nom et prénom"
                value={customerInfo.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
                className="w-full"
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>Téléphone</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="Votre numéro de téléphone"
                value={customerInfo.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                required
                className="w-full"
              />
            </div>

            {/* Delivery Zone */}
            <div className="space-y-2">
              <Label htmlFor="deliveryZone" className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Zone de livraison</span>
              </Label>
              {isLoadingZones ? (
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  <span className="text-sm text-muted-foreground">Chargement des zones...</span>
                </div>
              ) : (
                <Select value={selectedZoneId} onValueChange={setSelectedZoneId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionnez votre zone de livraison" />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryZones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{zone.name}</span>
                          <span className="text-xs text-muted-foreground">
                            Frais: {zone.deliveryFee} FCFA • {zone.estimatedTime}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-2">
              <h3 className="font-semibold text-sm">Récapitulatif de commande</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Articles:</span>
                  <span>{state.cart.itemCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sous-total:</span>
                  <span>{state.cart.total} FCFA</span>
                </div>
                {selectedZone && selectedZone.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Frais de livraison:</span>
                    <span>{selectedZone.deliveryFee} FCFA</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-primary border-t pt-2">
                  <span>Total:</span>
                  <span>{state.cart.total + (selectedZone?.deliveryFee || 0)} FCFA</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isSending}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-primary to-secondary hover:shadow-lg"
                disabled={isSending}
              >
                {isSending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Envoi...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Commander
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}