import React, { useState, useRef, useEffect } from 'react';
import { ShoppingCart, Share2, Eye } from 'lucide-react';
import { Product } from '@/types';
import { useApp } from '@/contexts/useApp';
import { ShareModal } from './ShareModal';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onViewDetails?: (product: Product) => void;
}


export function ProductCard({ product, onViewDetails }: ProductCardProps) {
  const { dispatch } = useApp();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Fermer le modal si on clique en dehors de la carte
  useEffect(() => {
    if (!isShareModalOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setIsShareModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isShareModalOpen]);

  const handleAddToCart = () => {
    // Calculer le prix avec promotion si applicable
    const finalPrice = product.promotion?.active
      ? product.promotion.discountType === 'percentage'
        ? Math.round(product.price * (1 - product.promotion.discountValue / 100))
        : Math.max(0, product.price - product.promotion.discountValue)
      : product.price;

    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        id: `${product.id}-${Date.now()}`,
        product,
        quantity: 1,
        price: finalPrice,
        name: product.name,
        image: product.image
      }
    });

    // Ajouter un toast de succès avec mention de la promotion
    const message = product.promotion?.active
      ? `${product.name} ajouté au panier avec ${product.promotion.discountType === 'percentage' ? product.promotion.discountValue + '%' : product.promotion.discountValue + ' FCFA'} de réduction !`
      : `${product.name} ajouté au panier !`;

    dispatch({
      type: 'ADD_TOAST',
      payload: {
        id: Date.now().toString(),
        type: 'success',
        message,
        avatar: '/src/assets/milna-owner.jpg'
      }
    });
  };

  const handleShare = () => {
    setIsShareModalOpen(true);
  };

  return (
    <div
      ref={cardRef}
      className={cn(
        'group relative bg-card rounded-xl border border-border overflow-hidden',
        'hover-lift transition-all duration-500 ease-out',
        'bg-gradient-card transform-gpu',
        'hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2',
        'before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-br before:from-white/5 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300'
      )}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        
        {/* Badge de disponibilité */}
        {!product.available && (
          <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-medium">
            Indisponible
          </div>
        )}

        {/* Badge de promotion */}
        {product.promotion?.active && (
          <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold shadow-lg">
            Promo !
          </div>
        )}

        {/* Actions rapides */}
        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col space-y-1">
          <button
            onClick={handleShare}
            className="p-2 bg-background/80 hover:bg-background text-foreground rounded-full shadow-medium transition-colors"
            title="Partager"
          >
            <Share2 className="h-4 w-4" />
          </button>
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(product)}
              className="p-2 bg-background/80 hover:bg-background text-foreground rounded-full shadow-medium transition-colors"
              title="Voir détails"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Contenu */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 mt-1">
            {product.description}
          </p>
        </div>

        {/* Prix et catégorie */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
              <span className={cn(
                'text-2xl font-bold',
                product.promotion?.active ? 'text-destructive line-through text-lg' : 'text-primary'
              )}>
                {product.price}
              </span>
              <span className="text-sm text-muted-foreground">FCFA</span>
            </div>
            {product.promotion?.active && (
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-green-600">
                  {product.promotion.discountType === 'percentage'
                    ? Math.round(product.price * (1 - product.promotion.discountValue / 100))
                    : Math.max(0, product.price - product.promotion.discountValue)
                  }
                </span>
                <span className="text-sm text-muted-foreground">FCFA</span>
                <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium">
                  -{product.promotion.discountType === 'percentage'
                    ? `${product.promotion.discountValue}%`
                    : `${product.promotion.discountValue} FCFA`
                  }
                </span>
              </div>
            )}
          </div>
          <span className={cn(
            'px-2 py-1 rounded-full text-xs font-medium',
            product.category === 'cremeux' && 'bg-cream text-foreground',
            product.category === 'liquide' && 'bg-primary/10 text-primary',
            product.category === 'creation' && 'bg-accent/10 text-accent'
          )}>
            {product.category === 'cremeux' && 'Crémeux'}
            {product.category === 'liquide' && 'Liquide'}
            {product.category === 'creation' && 'Création'}
          </span>
        </div>

        {/* Bouton d'ajout au panier avec effets 3D */}
        <button
          onClick={handleAddToCart}
          disabled={!product.available}
          className={cn(
            'group relative w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-300 transform-gpu overflow-hidden',
            product.available
              ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:shadow-xl hover:shadow-primary/25 hover:scale-105 hover:-translate-y-0.5 active:scale-95'
              : 'bg-muted text-muted-foreground cursor-not-allowed',
            'before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/20 before:to-transparent before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-700'
          )}
        >
          <ShoppingCart className={cn(
            'h-4 w-4 transition-transform duration-300',
            product.available && 'group-hover:scale-110 group-hover:rotate-12'
          )} />
          <span className="relative z-10">{product.available ? 'Ajouter au panier' : 'Indisponible'}</span>
          {product.available && (
            <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-secondary/30 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          )}
        </button>
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        product={product}
      />
    </div>
  );
}