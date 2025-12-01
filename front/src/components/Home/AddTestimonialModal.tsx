import React, { useState, useRef, useEffect } from 'react';
import { X, User, MapPin, Star, MessageSquare, Upload, Camera, Smile } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';
import { useApp } from '@/contexts/useApp';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/services/api';

interface AddTestimonialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddTestimonialModal({ isOpen, onClose, onSuccess }: AddTestimonialModalProps) {
  const { dispatch } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    rating: 5,
    comment: '',
    avatar: ''
  });
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // Limite de caractères pour les témoignages (environ 4 lignes)
  const MAX_COMMENT_LENGTH = 200;

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Veuillez sélectionner un fichier image valide.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
      return;
    }

    // Vérifier la taille (max 2MB pour éviter les problèmes de longueur)
    if (file.size > 2 * 1024 * 1024) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'L\'image ne doit pas dépasser 2MB.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
      return;
    }

    try {
      // Compresser et convertir en base64
      const compressedBase64 = await compressImage(file);
      setFormData(prev => ({ ...prev, avatar: compressedBase64 }));
      setAvatarPreview(compressedBase64);
    } catch (error) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Erreur lors du traitement de l\'image.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    }
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculer les nouvelles dimensions (max 300px de largeur/hauteur)
        const maxSize = 300;
        let { width, height } = img;

        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Dessiner l'image compressée
        ctx?.drawImage(img, 0, 0, width, height);

        // Convertir en base64 avec qualité réduite
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
        resolve(compressedBase64);
      };

      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  };

  const removeAvatar = () => {
    setFormData(prev => ({ ...prev, avatar: '' }));
    setAvatarPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onEmojiClick = (emojiData: { emoji: string }) => {
    setFormData(prev => {
      const newComment = prev.comment + emojiData.emoji;
      // Respecter la limite de caractères
      return {
        ...prev,
        comment: newComment.length <= MAX_COMMENT_LENGTH ? newComment : prev.comment
      };
    });
  };

  // Fermer le sélecteur d'emojis quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.location || !formData.comment) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Veuillez remplir tous les champs obligatoires.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createTestimonial({
        name: formData.name,
        location: formData.location,
        rating: formData.rating,
        comment: formData.comment,
        avatar: formData.avatar || undefined
      });

      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'success',
          message: 'Votre témoignage a été soumis avec succès !.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });

      // Reset form
      setFormData({
        name: '',
        location: '',
        rating: 5,
        comment: '',
        avatar: ''
      });
      setAvatarPreview('');
      setShowEmojiPicker(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      onSuccess();
      onClose();
    } catch (error) {
      dispatch({
        type: 'ADD_TOAST',
        payload: {
          id: Date.now().toString(),
          type: 'error',
          message: 'Erreur lors de l\'ajout du témoignage. Veuillez réessayer.',
          avatar: '/src/assets/milna-owner.jpg'
        }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-background rounded-2xl max-w-md w-full border border-border shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-xl font-bold">Soumettre un témoignage</h2>
              <p className="text-sm text-muted-foreground">
                Partagez votre expérience avec Milna Gourmet. Votre témoignage sera visible après validation.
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
                <span>Nom complet *</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Votre nom et prénom"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
                className="w-full"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Lieu *</span>
              </Label>
              <Input
                id="location"
                type="text"
                placeholder="Votre ville ou quartier"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                required
                className="w-full"
              />
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <Label className="flex items-center space-x-2">
                <Star className="h-4 w-4" />
                <span>Note</span>
              </Label>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleInputChange('rating', star)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={cn(
                        'h-6 w-6',
                        star <= formData.rating
                          ? 'fill-primary text-primary'
                          : 'text-muted-foreground'
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-2 relative">
              <Label htmlFor="comment" className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4" />
                  <span>Commentaire *</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-1 hover:bg-muted rounded-full transition-colors"
                  title="Ajouter un emoji"
                >
                  <Smile className="h-4 w-4 text-muted-foreground" />
                </button>
              </Label>

              {/* Emoji Picker - Position absolue pour ne pas allonger le modal */}
              {showEmojiPicker && (
                <div
                  ref={emojiPickerRef}
                  className="absolute bottom-full left-0 right-0 z-50 mb-2 border border-border rounded-lg p-3 bg-background shadow-lg"
                >
                  <EmojiPicker
                    onEmojiClick={onEmojiClick}
                    width="100%"
                    height={250}
                    previewConfig={{
                      showPreview: false
                    }}
                    skinTonesDisabled
                    searchDisabled={false}
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Cliquez sur un emoji pour l'ajouter à votre commentaire
                  </p>
                </div>
              )}

              <Textarea
                id="comment"
                placeholder="Partagez votre expérience..."
                value={formData.comment}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.length <= MAX_COMMENT_LENGTH) {
                    handleInputChange('comment', value);
                  }
                }}
                required
                className="w-full min-h-[100px] resize-none"
                maxLength={MAX_COMMENT_LENGTH}
              />
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>Maximum 4 lignes recommandées</span>
                <span>{formData.comment.length}/{MAX_COMMENT_LENGTH} caractères</span>
              </div>
            </div>

            {/* Avatar (optional) */}
            <div className="space-y-2">
              <Label className="flex items-center space-x-2">
                <Camera className="h-4 w-4" />
                <span>Photo de profil (optionnel)</span>
              </Label>

              {/* Preview */}
              {avatarPreview && (
                <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                  <img
                    src={avatarPreview}
                    alt="Preview"
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Image sélectionnée</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={removeAvatar}
                    className="text-xs"
                  >
                    Supprimer
                  </Button>
                </div>
              )}

              {/* File input */}
              <div className="flex items-center space-x-3">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="avatar-file"
                />
                <Label
                  htmlFor="avatar-file"
                  className="flex items-center space-x-2 px-4 py-2 border border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  <span className="text-sm">
                    {avatarPreview ? 'Changer l\'image' : 'Sélectionner une image'}
                  </span>
                </Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Formats acceptés: JPG, PNG, GIF. Taille max: 2MB (sera compressée automatiquement)
              </p>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-primary to-secondary hover:shadow-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Ajout...
                  </>
                ) : (
                  'Soumettre'
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}