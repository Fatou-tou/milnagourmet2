import React, { useState } from 'react';
import {
  Settings,
  Save,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Clock,
  Building,
  Phone,
  Mail,
  MapPin,
  Globe,
  Tag
} from 'lucide-react';
// import { api } from '@/services/api'; // Commenté car plus utilisé
import { StoreHours, ProductCategoryItem } from '@/types';

interface SettingsTabProps {
  storeHours: StoreHours[];
  productCategories: ProductCategoryItem[];
  loadDashboardData: () => Promise<void>;
  displaySuccessToast: (message: string) => void;
}

export function SettingsTab({ storeHours, productCategories, loadDashboardData, displaySuccessToast }: SettingsTabProps) {
  const [editingHours, setEditingHours] = useState<StoreHours[]>(storeHours);
  const [companyInfo, setCompanyInfo] = useState({
    name: 'Milna Gourmet',
    phone: '+241 06 61 03 04',
    address: 'Libreville, Gabon',
    slogan: 'Le Salon du Yaourt - Yaourts Gourmets Faits Maison',
    logo: '/src/assets/milna-logo.png'
  });
  const [socialMedia, setSocialMedia] = useState({
    facebook: 'https://facebook.com/milnagourmet',
    instagram: 'https://instagram.com/milnagourmet',
    whatsapp: 'https://wa.me/24106610304'
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdateStoreHours = () => {
    try {
      setIsSaving(true);
      // Simulation de mise à jour locale
      displaySuccessToast('Horaires d\'ouverture mis à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour des horaires:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleHourChange = (dayIndex: number, field: 'open' | 'close', value: string) => {
    const updatedHours = [...editingHours];
    updatedHours[dayIndex] = { ...updatedHours[dayIndex], [field]: value };
    setEditingHours(updatedHours);
  };

  const handleClosedChange = (dayIndex: number, closed: boolean) => {
    const updatedHours = [...editingHours];
    updatedHours[dayIndex] = { ...updatedHours[dayIndex], closed };
    setEditingHours(updatedHours);
  };

  const handleSaveAllSettings = () => {
    try {
      setIsSaving(true);
      // Simulation de sauvegarde
      setTimeout(() => {
        displaySuccessToast('Tous les paramètres ont été sauvegardés');
        setIsSaving(false);
      }, 1000);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      setIsSaving(false);
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Simulation d'upload - en production, utiliser un service comme Cloudinary
      const reader = new FileReader();
      reader.onload = (e) => {
        setCompanyInfo({...companyInfo, logo: e.target?.result as string});
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Paramètres</h2>
        <button
          onClick={handleSaveAllSettings}
          disabled={isSaving}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          {isSaving ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{isSaving ? 'Sauvegarde...' : 'Sauvegarder tout'}</span>
        </button>
      </div>

      {/* Horaires d'ouverture */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Clock className="h-5 w-5 text-blue-500" />
          <h3 className="text-lg font-semibold">Horaires d'ouverture</h3>
        </div>

        <div className="space-y-4">
          {editingHours.map((day, index) => (
            <div key={day.day} className="flex items-center space-x-4 p-4 border border-border rounded-lg">
              <div className="w-24 font-medium capitalize">
                {day.day}
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={day.closed}
                  onChange={(e) => handleClosedChange(index, e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">Fermé</span>
              </div>
              {!day.closed && (
                <>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm">Ouverture:</label>
                    <input
                      type="time"
                      value={day.open}
                      onChange={(e) => handleHourChange(index, 'open', e.target.value)}
                      className="p-2 border border-border rounded-lg"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm">Fermeture:</label>
                    <input
                      type="time"
                      value={day.close}
                      onChange={(e) => handleHourChange(index, 'close', e.target.value)}
                      className="p-2 border border-border rounded-lg"
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={handleUpdateStoreHours}
            disabled={isSaving}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sauvegarder les horaires
          </button>
        </div>
      </div>

      {/* Informations de l'entreprise */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Building className="h-5 w-5 text-green-500" />
          <h3 className="text-lg font-semibold">Informations de l'entreprise</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-1">Nom de l'entreprise</label>
            <input
              type="text"
              value={companyInfo.name}
              onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Téléphone</label>
            <input
              type="text"
              value={companyInfo.phone}
              onChange={(e) => setCompanyInfo({...companyInfo, phone: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Adresse</label>
            <input
              type="text"
              value={companyInfo.address}
              onChange={(e) => setCompanyInfo({...companyInfo, address: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Slogan</label>
            <input
              type="text"
              value={companyInfo.slogan}
              onChange={(e) => setCompanyInfo({...companyInfo, slogan: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Logo et branding */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-4">
          <ImageIcon className="h-5 w-5 text-purple-500" />
          <h3 className="text-lg font-semibold">Logo et branding</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Logo actuel</label>
            <div className="flex items-center space-x-4">
              <img
                src={companyInfo.logo}
                alt="Logo actuel"
                className="w-16 h-16 object-contain border border-border rounded"
              />
              <div>
                <label className="cursor-pointer px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors inline-block">
                  <Upload className="h-4 w-4 mr-2 inline" />
                  Changer le logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-muted-foreground mt-1">
                  Formats acceptés: PNG, JPG, SVG (max 2MB)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Réseaux sociaux */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Globe className="h-5 w-5 text-blue-500" />
          <h3 className="text-lg font-semibold">Réseaux sociaux</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Facebook</label>
            <input
              type="url"
              value={socialMedia.facebook}
              onChange={(e) => setSocialMedia({...socialMedia, facebook: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
              placeholder="https://facebook.com/votrepage"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Instagram</label>
            <input
              type="url"
              value={socialMedia.instagram}
              onChange={(e) => setSocialMedia({...socialMedia, instagram: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
              placeholder="https://instagram.com/votrecompte"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">WhatsApp</label>
            <input
              type="url"
              value={socialMedia.whatsapp}
              onChange={(e) => setSocialMedia({...socialMedia, whatsapp: e.target.value})}
              className="w-full p-2 border border-border rounded-lg"
              placeholder="https://wa.me/241xxxxxxxxx"
            />
          </div>
        </div>
      </div>

      {/* Statistiques des catégories */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Tag className="h-5 w-5 text-orange-500" />
          <h3 className="text-lg font-semibold">Catégories de produits</h3>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">{productCategories.filter(cat => cat.active).length}</div>
              <div className="text-sm text-muted-foreground">Catégories actives</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-600">{productCategories.filter(cat => !cat.active).length}</div>
              <div className="text-sm text-muted-foreground">Catégories inactives</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{productCategories.length}</div>
              <div className="text-sm text-muted-foreground">Total catégories</div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium">Liste des catégories</h4>
            {productCategories.map((category) => (
              <div key={category.id} className="flex justify-between items-center p-3 border border-border rounded-lg">
                <div>
                  <span className="font-medium">{category.name}</span>
                  {category.description && (
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                  )}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  category.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {category.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bouton de sauvegarde final */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveAllSettings}
          disabled={isSaving}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 text-lg"
        >
          {isSaving ? (
            <RefreshCw className="h-5 w-5 animate-spin" />
          ) : (
            <Save className="h-5 w-5" />
          )}
          <span>{isSaving ? 'Sauvegarde en cours...' : 'Sauvegarder tous les paramètres'}</span>
        </button>
      </div>
    </div>
  );
}