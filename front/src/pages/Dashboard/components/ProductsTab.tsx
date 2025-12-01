import React, { useState } from 'react';
import {
  Package,
  Edit,
  Trash2,
  Apple,
  Cookie,
  Wheat,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  Archive,
  Tag
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { Product, ProductCategory, ProductCategoryItem, CreationSize, CreationOptions } from '@/types';

interface ProductsTabProps {
  allProductsForTab: Product[];
  productCategories: ProductCategoryItem[];
  creationSizes: CreationSize[];
  creationOptions: CreationOptions;
  loadDashboardData: () => Promise<void>;
  displaySuccessToast: (message: string) => void;
  setAddProductModal: (open: boolean) => void;
  setDeleteModal: (open: React.SetStateAction<{ isOpen: boolean; item?: Product | import("@/types").User; type: "product" | "user"; }>) => void;
  setAddCategoryModal: (open: boolean) => void;
  setAddSizeModal: (open: boolean) => void;
  setFruitsModal: (open: boolean) => void;
  setSaucesModal: (open: boolean) => void;
  setCerealesModal: (open: boolean) => void;
}

export function ProductsTab({
  allProductsForTab,
  productCategories,
  creationSizes,
  creationOptions,
  loadDashboardData,
  displaySuccessToast,
  setAddProductModal,
  setDeleteModal,
  setAddCategoryModal,
  setAddSizeModal,
  setFruitsModal,
  setSaucesModal,
  setCerealesModal
}: ProductsTabProps) {
  const [showArchived, setShowArchived] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'category'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Filtrage et tri avancés
  const filteredAndSortedProducts = allProductsForTab
    .filter(product => {
      // Filtre archivés
      if (!showArchived && product.archived) return false;

      // Filtre recherche
      if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !product.description.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      // Filtre catégorie
      if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
      }

      // Filtre disponibilité
      if (availabilityFilter !== 'all') {
        if (availabilityFilter === 'available' && !product.available) return false;
        if (availabilityFilter === 'unavailable' && product.available) return false;
      }

      return true;
    })
    .sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'category':
          aValue = a.category;
          bValue = b.category;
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

  const displayedProducts = filteredAndSortedProducts;

  const handleToggleAvailability = async (productId: string, currentStatus: boolean) => {
    try {
      const formData = new FormData();
      formData.append('available', (!currentStatus).toString());
      await api.updateProduct(productId, formData);
      await loadDashboardData();
      displaySuccessToast(`Produit ${!currentStatus ? 'activé' : 'désactivé'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  const handleToggleArchive = async (productId: string, currentStatus: boolean) => {
    try {
      const formData = new FormData();
      formData.append('archive', (!currentStatus).toString());
      await api.updateProduct(productId, formData);
      await loadDashboardData();
      displaySuccessToast(`Produit ${!currentStatus ? 'archivé' : 'désarchivé'}`);
    } catch (error) {
      console.error('Erreur lors de l\'archivage:', error);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
  };

  const handleSaveProduct = async (updatedProduct: Product) => {
    try {
      const formData = new FormData();
      formData.append('nom', updatedProduct.name);
      formData.append('description', updatedProduct.description || '');
      formData.append('prix', updatedProduct.price.toString());
      formData.append('categorie', updatedProduct.category);
      formData.append('disponible', updatedProduct.available.toString());
      if (updatedProduct.image) {
        formData.append('image', updatedProduct.image);
      }
      await api.updateProduct(updatedProduct.id, formData);
      setEditingProduct(null);
      await loadDashboardData();
      displaySuccessToast(`Produit "${updatedProduct.name}" modifié avec succès`);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  const handleDeleteProduct = (product: Product) => {
    setDeleteModal({ isOpen: true, item: product, type: 'product' });
  };

  return (
    <div className="space-y-6">
      {/* Statistiques produits */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-primary">{allProductsForTab.length}</div>
          <div className="text-sm text-muted-foreground">Total produits</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-green-600">{allProductsForTab.filter(p => !p.archived).length}</div>
          <div className="text-sm text-muted-foreground">Produits actifs</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-orange-600">{allProductsForTab.filter(p => p.archived).length}</div>
          <div className="text-sm text-muted-foreground">Archivés</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-blue-600">{productCategories.filter(cat => cat.active).length}</div>
          <div className="text-sm text-muted-foreground">Catégorie{productCategories.filter(cat => cat.active).length !== 1 ? 's' : ''}</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-lg font-bold text-purple-600 truncate">
            {allProductsForTab.length > 0 ? allProductsForTab[0].name : 'Aucun'}
          </div>
          <div className="text-sm text-muted-foreground">Produit le plus récent</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des produits</h2>
          <button
            onClick={() => setAddProductModal(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Ajouter un produit
          </button>
        </div>

        {/* Filtres avancés */}
        <div className="bg-card rounded-lg border border-border p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Recherche */}
            <div>
              <label className="block text-sm font-medium mb-1">Rechercher</label>
              <input
                type="text"
                placeholder="Nom ou description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-border rounded-lg"
              />
            </div>

            {/* Catégorie */}
            <div>
              <label className="block text-sm font-medium mb-1">Catégorie</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | ProductCategory)}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="all">Toutes</option>
                {productCategories.filter(cat => cat.active).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Disponibilité */}
            <div>
              <label className="block text-sm font-medium mb-1">Disponibilité</label>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available' | 'unavailable')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="all">Tous</option>
                <option value="available">Activés</option>
                <option value="unavailable">Désactivés</option>
              </select>
            </div>

            {/* Tri */}
            <div>
              <label className="block text-sm font-medium mb-1">Trier par</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'category')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="name">Nom</option>
                <option value="price">Prix</option>
                <option value="category">Catégorie</option>
              </select>
            </div>

            {/* Ordre de tri */}
            <div>
              <label className="block text-sm font-medium mb-1">Ordre</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                className="w-full p-2 border border-border rounded-lg"
              >
                <option value="asc">Croissant</option>
                <option value="desc">Décroissant</option>
              </select>
            </div>
          </div>

          {/* Boutons d'actions */}
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={() => setShowArchived(!showArchived)}
              className={cn(
                'px-4 py-2 rounded-lg transition-colors',
                showArchived
                  ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              )}
            >
              {showArchived ? 'Masquer archivés' : 'Voir archivés'}
            </button>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setAvailabilityFilter('all');
                  setSortBy('name');
                  setSortOrder('asc');
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Réinitialiser
              </button>
              <span className="text-sm text-muted-foreground self-center">
                {displayedProducts.length} produit{displayedProducts.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gestion des catégories */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Gestion des catégories</h3>

        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-muted-foreground">
            Gérez les catégories de produits pour organiser votre catalogue
          </p>
          <button
            onClick={() => setAddCategoryModal(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Ajouter une catégorie</span>
          </button>
        </div>

        <div className="space-y-3">
          {productCategories.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucune catégorie définie. Ajoutez-en une pour commencer à organiser vos produits.
            </p>
          ) : (
            productCategories.map((category) => (
              <div key={category.id} className="flex justify-between items-center p-3 border border-border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Tag className="h-5 w-5 text-primary" />
                  <div>
                    <span className="font-medium">{category.name}</span>
                    {category.description && (
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={cn(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    category.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  )}>
                    {category.active ? 'Active' : 'Inactive'}
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => {/* handleEditCategory(category) */}}
                      className="p-1 text-muted-foreground hover:text-foreground"
                      title="Modifier"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {/* handleDeleteCategory(category.id, category.name) */}}
                      className="p-1 text-muted-foreground hover:text-destructive"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Gestion des options de création */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Options de création personnalisée</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tailles */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium">Tailles disponibles</h4>
              <button
                onClick={() => setAddSizeModal(true)}
                className="bg-primary text-primary-foreground px-3 py-1 rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                Ajouter
              </button>
            </div>
            <div className="space-y-2">
              {creationSizes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Aucune taille définie. Ajoutez-en une pour commencer.
                </p>
              ) : (
                creationSizes.map((size) => (
                  <div key={size.name} className="flex justify-between items-center p-2 border border-border rounded">
                    <div>
                      <span className="font-medium capitalize">{size.name}</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {size.price} FCFA - {size.fruits} fruit{size.fruits > 1 ? 's' : ''}, {size.sauces} sauce{size.sauces > 1 ? 's' : ''}, {size.cereales ? 'avec' : 'sans'} céréales
                      </span>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => {/* handleEditSize(size) */}}
                        className="p-1 text-muted-foreground hover:text-foreground"
                        title="Modifier"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {/* handleDeleteSize(size.name) */}}
                        className="p-1 text-muted-foreground hover:text-destructive"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Ingrédients */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium">Ingrédients disponibles</h4>
              <div className="flex space-x-2">
                <button
                  onClick={() => setFruitsModal(true)}
                  className="bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600 transition-colors text-sm flex items-center space-x-1"
                >
                  <Apple className="h-4 w-4" />
                  <span>Fruits ({creationOptions.fruits.length})</span>
                </button>
                <button
                  onClick={() => setSaucesModal(true)}
                  className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition-colors text-sm flex items-center space-x-1"
                >
                  <Cookie className="h-4 w-4" />
                  <span>Sauces ({creationOptions.sauces.length})</span>
                </button>
                <button
                  onClick={() => setCerealesModal(true)}
                  className="bg-purple-500 text-white px-3 py-1 rounded-lg hover:bg-purple-600 transition-colors text-sm flex items-center space-x-1"
                >
                  <Wheat className="h-4 w-4" />
                  <span>Céréales ({creationOptions.cereales.length})</span>
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {/* Fruits */}
              <div className="flex justify-between items-center p-2 border border-border rounded">
                <div className="flex items-center space-x-3">
                  <Apple className="h-5 w-5 text-orange-500" />
                  <div>
                    <span className="font-medium">Fruits</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {creationOptions.fruits.length} disponible{creationOptions.fruits.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setFruitsModal(true)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                    title="Gérer les fruits"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Sauces */}
              <div className="flex justify-between items-center p-2 border border-border rounded">
                <div className="flex items-center space-x-3">
                  <Cookie className="h-5 w-5 text-blue-500" />
                  <div>
                    <span className="font-medium">Sauces</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {creationOptions.sauces.length} disponible{creationOptions.sauces.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setSaucesModal(true)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                    title="Gérer les sauces"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Céréales */}
              <div className="flex justify-between items-center p-2 border border-border rounded">
                <div className="flex items-center space-x-3">
                  <Wheat className="h-5 w-5 text-purple-500" />
                  <div>
                    <span className="font-medium">Céréales</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {creationOptions.cereales.length} disponible{creationOptions.cereales.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setCerealesModal(true)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                    title="Gérer les céréales"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des produits */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedProducts.map((product) => (
          <div key={product.id} className={cn(
            'bg-card rounded-lg border border-border p-4 relative',
            product.archived && 'opacity-60 border-orange-200'
          )}>
            {product.archived && (
              <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                Archivé
              </div>
            )}

            {product.image && (
              <img src={product.image} alt={product.name} className="w-full h-32 object-cover rounded-lg mb-3" />
            )}

            <h3 className="font-semibold">{product.name}</h3>
            <p className="text-sm text-muted-foreground mb-1">{product.description}</p>
            <p className="text-xs text-muted-foreground mb-2">
              Catégorie: {productCategories.find(cat => cat.id === product.category)?.name || product.category}
            </p>

            {/* Afficher les ingrédients pour les produits de création */}
            {product.category === 'creation' && (
              <div className="mb-2 text-xs text-muted-foreground">
                <div className="grid grid-cols-3 gap-1">
                  <div>Fruits: {creationOptions.fruits.length}</div>
                  <div>Sauces: {creationOptions.sauces.length}</div>
                  <div>Céréales: {creationOptions.cereales.length}</div>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-primary">{product.price} FCFA</span>
              <span className={cn(
                'px-2 py-1 rounded-full text-xs font-medium',
                product.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              )}>
                {product.available ? 'Activé' : 'Désactivé'}
              </span>
            </div>

            {/* Promotions */}
            {product.promotion?.active && (
              <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                <div className="text-xs text-yellow-800">
                  Promotion: {product.promotion.discountType === 'percentage'
                    ? `-${product.promotion.discountValue}%`
                    : `-${product.promotion.discountValue} FCFA`
                  }
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleEditProduct(product)}
                className="flex-1 bg-blue-100 text-blue-800 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors"
              >
                Modifier
              </button>

              <button
                onClick={() => handleToggleArchive(product.id, product.archived || false)}
                className={cn(
                  'flex-1 px-3 py-1 rounded text-xs transition-colors',
                  product.archived
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                )}
              >
                {product.archived ? 'Désarchiver' : 'Archiver'}
              </button>

              <button
                onClick={() => handleDeleteProduct(product)}
                className="flex-1 bg-red-100 text-red-800 px-3 py-1 rounded text-xs hover:bg-red-200 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal d'édition */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Modifier le produit</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Prix (FCFA)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({...editingProduct, price: parseInt(e.target.value)})}
                    className="w-full p-2 border border-border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Catégorie</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value as ProductCategory})}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="">Choisir une catégorie...</option>
                    {productCategories.filter(cat => cat.active).map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Section Image */}
              <div>
                <label className="block text-sm font-medium mb-2">Image du produit</label>
                <select
                  value={editingProduct.image || ''}
                  onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                >
                  <option value="">Choisir une image...</option>
                  <option value="/src/assets/hero-banner.jpg">Hero Banner</option>
                  <option value="/src/assets/milna-logo.png">Logo Milna</option>
                  <option value="/src/assets/yogurt-creation.jpg">Création Yaourt</option>
                  <option value="/src/assets/yogurt-hero.jpg">Hero Yaourt</option>
                  <option value="/src/assets/yogurt-liquid.jpg">Yaourt Liquide</option>
                  <option value="/src/assets/yogurt-nature.jpg">Yaourt Nature</option>
                </select>

                {/* Preview de l'image */}
                {editingProduct.image && (
                  <div className="mt-3">
                    <p className="text-sm font-medium mb-2">Aperçu:</p>
                    <img
                      src={editingProduct.image}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg border border-border"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.available}
                    onChange={(e) => setEditingProduct({...editingProduct, available: e.target.checked})}
                  />
                  <span className="text-sm">Activé</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleSaveProduct(editingProduct)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}