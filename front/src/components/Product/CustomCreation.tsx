import React, { useState, useEffect } from 'react';
import { Plus, Minus, ShoppingCart, X } from 'lucide-react';
import { useApp } from '@/contexts/useApp';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { CreationSize, CreationOptions as ApiCreationOptions } from '@/types';

interface CustomCreationProps {
  isOpen: boolean;
  onClose: () => void;
}

type Size = 'moyen' | 'maxi';

interface LocalCreationOptions {
  size: Size;
  fruits: string[];
  sauces: string[];
  cereales: string[];
  quantity: number;
}

export function CustomCreation({ isOpen, onClose }: CustomCreationProps) {
  const { dispatch } = useApp();
  const [creation, setCreation] = useState<LocalCreationOptions>({
    size: 'moyen',
    fruits: [],
    sauces: [],
    cereales: [],
    quantity: 1
  });

  const [creationSizes, setCreationSizes] = useState<CreationSize[]>([]);
  const [creationOptions, setCreationOptions] = useState<ApiCreationOptions | null>(null);
  const [loading, setLoading] = useState(true);

  // Charger les données depuis l'API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [sizesResp, optionsResp] = await Promise.all([
          api.getCreationSizes(),
          api.getCreationOptions()
        ]);
        setCreationSizes((sizesResp.data ?? sizesResp ?? []) as CreationSize[]);
        setCreationOptions((optionsResp.data ?? optionsResp ?? null) as ApiCreationOptions | null);
      } catch (error) {
        console.error('Erreur lors du chargement des données de création:', error);
        // Ne plus utiliser de données statiques en fallback
        // Les données doivent venir de la base de données
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const currentSize = creationSizes.find(size => size.nom === creation.size);
  const config = currentSize ? {
    price: currentSize.prix,
    maxFruits: currentSize.maxFruits,
    maxSauces: currentSize.maxSauces,
    description: `${currentSize.maxFruits} fruit${currentSize.maxFruits > 1 ? 's' : ''} + ${currentSize.maxSauces} sauce${currentSize.maxSauces > 1 ? 's' : ''} + céréales`
  } : null;

  const toggleFruit = (fruit: string) => {
    setCreation(prev => {
      const newFruits = prev.fruits.includes(fruit)
        ? prev.fruits.filter(f => f !== fruit)
        : prev.fruits.length < config.maxFruits
        ? [...prev.fruits, fruit]
        : prev.fruits;
      return { ...prev, fruits: newFruits };
    });
  };

  const toggleSauce = (sauce: string) => {
    setCreation(prev => {
      const newSauces = prev.sauces.includes(sauce)
        ? prev.sauces.filter(s => s !== sauce)
        : prev.sauces.length < config.maxSauces
        ? [...prev.sauces, sauce]
        : prev.sauces;
      return { ...prev, sauces: newSauces };
    });
  };

  const toggleCereale = (cereale: string) => {
    setCreation(prev => ({
      ...prev,
      cereales: prev.cereales.includes(cereale) ? [] : [cereale]
    }));
  };

  const updateQuantity = (delta: number) => {
    setCreation(prev => ({
      ...prev,
      quantity: Math.max(1, prev.quantity + delta)
    }));
  };

  const addToCart = async () => {
    try {
      const { cartService } = await import('@/services/cart');

      // Trouver la taille sélectionnée pour obtenir son ID
      const selectedSize = creationSizes.find(size => size.nom === creation.size);
      if (!selectedSize) {
        throw new Error('Taille non trouvée');
      }

      // Ajouter la création personnalisée via l'API backend
      await cartService.addCustomCreation({
        tailleId: selectedSize.id,
        quantity: creation.quantity,
        price: config.price,
        fruits: creation.fruits.length > 0 ? creation.fruits : undefined,
        sauces: creation.sauces.length > 0 ? creation.sauces : undefined,
        cereales: creation.cereales.length > 0 ? creation.cereales : undefined
      });

      // Créer l'élément pour le state local (avec un ID temporaire qui sera remplacé lors du refresh)
      const name = `Gourmet Création ${creation.size.charAt(0).toUpperCase() + creation.size.slice(1)}`;
      const description = [
        `Fruits: ${creation.fruits.join(', ') || 'Aucun'}`,
        `Sauces: ${creation.sauces.join(', ') || 'Aucune'}`,
        `Céréales: ${creation.cereales.join(', ') || 'Aucune'}`
      ].join(' • ');

      dispatch({
        type: 'ADD_TO_CART',
        payload: {
          id: `creation-temp-${Date.now()}`, // ID temporaire, sera remplacé lors du refresh du panier
          name,
          description,
          price: config.price,
          quantity: creation.quantity,
          image: '/src/assets/yogurt-creation.jpg'
        }
      });

      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: `Gourmet Création ajouté au panier.`,
          avatar: '/src/assets/milna-owner.jpg'
        }
      });

      // Reset form
      setCreation({
        size: 'moyen',
        fruits: [],
        sauces: [],
        cereales: [],
        quantity: 1
      });

      onClose();
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la création personnalisée:', error);
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Erreur lors de l\'ajout au panier. Veuillez réessayer.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    }
  };

  const isValid = creation.fruits.length > 0 || creation.sauces.length > 0 || creation.cereales.length > 0;

  if (!isOpen) return null;

  if (loading || !config || !creationOptions) {
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-50 animate-fade-in" onClick={onClose} />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl max-w-md w-full p-8 border border-border">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Chargement des options...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-background rounded-2xl max-w-4xl w-full max-h-[85vh] sm:max-h-[90vh] overflow-hidden border border-border flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold">Créer mon Gourmet</h2>
              <p className="text-muted-foreground">Composez votre yaourt selon vos envies</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Choix de la taille */}
            <div>
              <h3 className="text-lg font-semibold mb-4">1. Choisissez votre taille</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {creationSizes.map((sizeConfig) => (
                   <button
                     key={sizeConfig.nom}
                     onClick={() => setCreation(prev => ({
                       ...prev,
                       size: sizeConfig.nom as Size,
                       fruits: [],
                       sauces: []
                     }))}
                     className={cn(
                       'p-6 rounded-lg border-2 transition-all text-left',
                       creation.size === sizeConfig.nom
                         ? 'border-primary bg-primary/10'
                         : 'border-border hover:border-primary/50'
                     )}
                   >
                     <h4 className="font-semibold text-lg capitalize">{sizeConfig.nom}</h4>
                     <p className="text-2xl font-bold text-primary">{sizeConfig.prix} FCFA</p>
                     <p className="text-sm text-muted-foreground">
                       {sizeConfig.maxFruits} fruit{sizeConfig.maxFruits > 1 ? 's' : ''} + {sizeConfig.maxSauces} sauce{sizeConfig.maxSauces > 1 ? 's' : ''} + céréales
                     </p>
                   </button>
                 ))}
              </div>
            </div>

            {/* Choix des fruits */}
            <div>
              <h3 className="text-lg font-semibold mb-2">
                2. Choisissez vos fruits 
                <span className="text-sm text-muted-foreground ml-2">
                  ({creation.fruits.length}/{config.maxFruits})
                </span>
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {creationOptions.fruits.map((fruit) => (
                  <button
                    key={fruit}
                    onClick={() => toggleFruit(fruit)}
                    disabled={!creation.fruits.includes(fruit) && creation.fruits.length >= config.maxFruits}
                    className={cn(
                      'p-3 rounded-lg border transition-all text-sm',
                      creation.fruits.includes(fruit)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                  >
                    {fruit}
                  </button>
                ))}
              </div>
            </div>

            {/* Choix des sauces */}
            <div>
              <h3 className="text-lg font-semibold mb-2">
                3. Choisissez vos sauces 
                <span className="text-sm text-muted-foreground ml-2">
                  ({creation.sauces.length}/{config.maxSauces})
                </span>
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {creationOptions.sauces.map((sauce) => (
                  <button
                    key={sauce}
                    onClick={() => toggleSauce(sauce)}
                    disabled={!creation.sauces.includes(sauce) && creation.sauces.length >= config.maxSauces}
                    className={cn(
                      'p-3 rounded-lg border transition-all text-sm',
                      creation.sauces.includes(sauce)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                  >
                    {sauce}
                  </button>
                ))}
              </div>
            </div>

            {/* Choix des céréales */}
            <div>
              <h3 className="text-lg font-semibold mb-2">4. Choisissez votre céréale (optionnel)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {creationOptions.cereales.map((cereale) => (
                  <button
                    key={cereale}
                    onClick={() => toggleCereale(cereale)}
                    className={cn(
                      'p-3 rounded-lg border transition-all text-sm',
                      creation.cereales.includes(cereale)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    {cereale}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantité et ajout au panier - Amélioré pour mobile */}
            <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border p-4 sm:p-6 space-y-4 shadow-lg">
              {/* Quantité */}
              <div className="flex items-center justify-center sm:justify-start space-x-4">
                <span className="font-semibold text-sm sm:text-base">Quantité:</span>
                <div className="flex items-center space-x-2 bg-muted/50 rounded-lg p-1">
                  <button
                    onClick={() => updateQuantity(-1)}
                    className="p-2 hover:bg-muted rounded-full transition-all hover:scale-110"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-lg">{creation.quantity}</span>
                  <button
                    onClick={() => updateQuantity(1)}
                    className="p-2 hover:bg-muted rounded-full transition-all hover:scale-110"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Total et bouton - Layout amélioré pour mobile */}
              <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 sm:space-x-6">
                <div className="text-center sm:text-right bg-primary/5 rounded-lg p-4 sm:p-3 w-full sm:w-auto">
                  <p className="text-sm text-muted-foreground font-medium">Total à payer</p>
                  <p className="text-3xl sm:text-2xl font-bold text-primary">
                    {config.price * creation.quantity} FCFA
                  </p>
                </div>
                <button
                  onClick={addToCart}
                  disabled={!isValid}
                  className={cn(
                    'flex items-center justify-center space-x-2 w-full sm:w-auto px-8 py-4 sm:px-6 sm:py-3 rounded-lg font-semibold transition-all transform-gpu',
                    isValid
                      ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:shadow-xl hover:shadow-primary/25 hover:scale-105 active:scale-95'
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  )}
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span className="text-lg sm:text-base">Ajouter au panier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}


