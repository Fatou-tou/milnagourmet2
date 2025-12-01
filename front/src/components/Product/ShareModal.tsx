import React from 'react';
import { X, Share2 } from 'lucide-react';
import { Product } from '@/types';
import { cn } from '@/lib/utils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

export function ShareModal({ isOpen, onClose, product }: ShareModalProps) {
  if (!isOpen) return null;

  const shareUrl = window.location.origin + '/';
  const shareText = `Découvre le plaisir à l'état pur !
Notre ${product.name} t'offre un yaourt, doux et irrésistible… parfait pour une pause fraîche et gourmande.

Prix : ${product.price} FCFA
Goûte-le et laisse-toi surprendre !

👉 Commandez votre Gourmet Simple ici : ${shareUrl}`;

  const shareOptions = [
    {
      name: 'WhatsApp',
      icon: faWhatsapp,
      color: 'bg-green-500 hover:bg-green-600',
      action: () => {
        const message = encodeURIComponent(shareText);
        const url = `https://wa.me/?text=${message}`;
        window.open(url, '_blank');
        // Petit délai pour s'assurer que l'action est terminée
        setTimeout(() => Promise.resolve(), 100);
      }
    },
    {
      name: 'X (Twitter)',
      icon: faXTwitter,
      color: 'bg-black hover:bg-gray-800',
      action: () => {
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
        window.open(url, '_blank');
        setTimeout(() => Promise.resolve(), 100);
      }
    }
  ];


  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-fade-in cursor-pointer"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-background rounded-2xl max-w-md w-full border border-border shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <Share2 className="h-6 w-6 text-primary" />
              <div>
                <h2 className="text-xl font-bold">Partager</h2>
                <p className="text-sm text-muted-foreground">{product.name}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Product Preview */}
            <div className="flex items-center space-x-4 mb-6 p-4 bg-muted/30 rounded-lg">
              <img
                src={product.image}
                alt={product.name}
                className="w-16 h-16 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{product.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                <p className="text-lg font-bold text-primary mt-1">{product.price} FCFA</p>
              </div>
            </div>

            {/* Share Options */}
            <div className="space-y-3">
              <h3 className="font-semibold text-center mb-4">Choisissez une plateforme</h3>
              <div className="grid grid-cols-2 gap-3">
                {shareOptions.map((option) => (
                  <button
                    key={option.name}
                    onClick={() => {
                      try {
                        option.action();
                        setTimeout(() => onClose(), 150);
                      } catch (error) {
                        console.error('Erreur lors du partage:', error);
                        onClose();
                      }
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center p-4 rounded-lg text-white font-medium transition-all transform-gpu hover:scale-105 active:scale-95',
                      option.color
                    )}
                  >
                    <FontAwesomeIcon icon={option.icon} className="h-6 w-6 mb-2" />
                    <span className="text-sm">{option.name}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}