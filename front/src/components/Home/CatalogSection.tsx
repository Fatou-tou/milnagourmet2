import React, { useState, useCallback, useEffect } from 'react';
import { ProductCard } from '@/components/Product/ProductCard';
import { CustomCreation } from '@/components/Product/CustomCreation';
import { Product, ProductCategoryItem, CatalogSectionData } from '@/types';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Plus, Tag } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { api } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export function CatalogSection() {
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState<'all' | string | number>('all');
  const [isCreationOpen, setIsCreationOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<ProductCategoryItem[]>([]);
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [catalogData, setCatalogData] = useState<CatalogSectionData | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    slidesToScroll: 1,
    breakpoints: {
      '(min-width: 768px)': { slidesToScroll: 2 },
      '(min-width: 1024px)': { slidesToScroll: 3 },
      '(min-width: 1280px)': { slidesToScroll: 4 },
    }
  }, [Autoplay({ delay: 4000, stopOnInteraction: true })]);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) emblaApi.scrollTo(index);
  }, [emblaApi]);

  const onInit = useCallback((emblaApi: { scrollSnapList: () => number[] }) => {
    setScrollSnaps(emblaApi.scrollSnapList());
  }, []);

  const onSelect = useCallback((emblaApi: { selectedScrollSnap: () => number }) => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, []);

  // Charger les produits et catégories au montage du composant
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Chargement des données...');
        setLoading(true);

        // Charger les données de la section catalogue
        const catalogSectionData = await api.getCatalogSectionData();
        setCatalogData(catalogSectionData.data as CatalogSectionData ?? null);

        // Charger les produits
        const productsData = await api.getProducts();
        setProducts(productsData.data as Product[] ?? []);

        // Charger les catégories
        const categoriesData = await api.getProductCategories();
        setCategories(categoriesData.data as ProductCategoryItem[] ?? []);

        console.log('Données chargées depuis l\'API');
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        setCatalogData(null);
        setProducts([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('select', onSelect);
  }, [emblaApi, onInit, onSelect]);

  // Mapping des IDs de catégories vers les noms de catégories des produits
  const categoryIdToName: { [key: number]: string } = {
    1: 'cremeux',
    2: 'liquide',
    3: 'creation'
  };

  // Construire la liste des catégories avec "Tout" et "Création" en dur
  const displayCategories = [
    { id: 'all', name: 'Tout' },
    ...categories.filter(cat => cat.active && cat.name !== 'Création').map(cat => ({ id: cat.id, name: cat.name })),
    { id: 'creation', name: 'Création' },
  ];

  // Filtrer les produits selon la catégorie active et exclure les archivés/indisponibles
  const filteredProducts = products.filter(product => {
    // Exclure les produits archivés ou indisponibles
    if (product.archived || !product.available) return false;

    if (activeCategory === 'all') return true;
    if (activeCategory === 'creation') return false;
    return product.category === categoryIdToName[activeCategory as number];
  });

  return (
    <section id="catalog" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="text-foreground">Notre </span>
            <span className="bg-gradient-primary bg-clip-text text-transparent">Catalogue</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {catalogData?.description || 'Découvrez notre sélection de yaourts gourmets, préparés avec amour et des ingrédients de qualité'}
          </p>
        </div>

        {/* Filtres par catégorie */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {displayCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                'flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition-all duration-300',
                activeCategory === category.id
                  ? 'bg-gradient-primary text-primary-foreground shadow-glow'
                  : 'bg-card text-foreground hover:bg-primary/10 hover:text-primary border border-border'
              )}
            >
              <span>{category.name}</span>
            </button>
          ))}

          {/* Bouton d'ajout de catégorie pour les admins */}
          {user?.role === 'admin' && (
            <button
              onClick={() => setIsAddCategoryModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-3 rounded-full font-medium bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary border border-border border-dashed transition-all duration-300"
              title="Ajouter une catégorie"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Ajouter</span>
            </button>
          )}
        </div>

        {/* Grille de produits */}
        {activeCategory === 'creation' ? (
          /* Section Création personnalisée */
          <div className="text-center py-20">
            <div className="bg-gradient-card rounded-2xl p-12 max-w-2xl mx-auto border border-border">
              <div className="text-6xl mb-6"></div>
              <h3 className="text-2xl font-bold mb-4">{catalogData?.creationTitle || 'Création Personnalisée'}</h3>
              <p className="text-muted-foreground mb-8">
                {catalogData?.creationDescription || 'Composez votre yaourt gourmet selon vos envies ! Choisissez votre taille, vos fruits, vos sauces et vos céréales.'}
              </p>

              <button
                onClick={() => setIsCreationOpen(true)}
                className="bg-gradient-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:shadow-glow hover:scale-105 transition-all"
              >
                {catalogData?.creationButtonText || 'Créer mon Gourmet'}
              </button>
            </div>
          </div>
        ) : (
          /* Carousel de produits */
          <div className="relative">
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex gap-6">
                {filteredProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="flex-none w-full sm:w-1/2 lg:w-1/3 xl:w-1/4 animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation buttons */}
            {scrollSnaps.length > 1 && (
              <>
                <button
                  onClick={scrollPrev}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-background/90 hover:bg-background border border-border rounded-full p-3 shadow-xl transition-all hover:scale-110 hover:shadow-2xl hover:shadow-primary/20"
                  aria-label="Previous products"
                >
                  <ChevronLeft className="h-5 w-5 text-primary" />
                </button>
                <button
                  onClick={scrollNext}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-background/90 hover:bg-background border border-border rounded-full p-3 shadow-xl transition-all hover:scale-110 hover:shadow-2xl hover:shadow-primary/20"
                  aria-label="Next products"
                >
                  <ChevronRight className="h-5 w-5 text-primary" />
                </button>
              </>
            )}

            {/* Dots indicators */}
            {scrollSnaps.length > 1 && (
              <div className="flex justify-center space-x-2 mt-8">
                {scrollSnaps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => scrollTo(index)}
                    className={cn(
                      'w-3 h-3 rounded-full transition-all duration-300',
                      index === selectedIndex
                        ? 'bg-primary scale-125 shadow-lg'
                        : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    )}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Message si aucun produit */}
        {filteredProducts.length === 0 && activeCategory !== 'creation' && !loading && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">{catalogData?.emptyMessage || 'Aucun produit trouvé'}</h3>
            <p className="text-muted-foreground">
              {catalogData?.emptySubMessage || 'Essayez une autre catégorie ou revenez plus tard'}
            </p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement des produits...</p>
          </div>
        )}
      </div>

      {/* Custom Creation Modal */}
      <CustomCreation
        isOpen={isCreationOpen}
        onClose={() => setIsCreationOpen(false)}
      />

      {/* Add Category Modal */}
      {isAddCategoryModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-6 w-full max-w-md border border-border">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-full">
                <Tag className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Ajouter une catégorie</h3>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!newCategoryName.trim()) return;

              try {
                const newCategory: ProductCategoryItem = {
                  id: Date.now(),
                  name: newCategoryName.trim(),
                  description: newCategoryDescription.trim(),
                  active: true,
                  createdAt: new Date().toISOString()
                };

                // Ajouter via l'API
                await api.createProductCategory(newCategory);

                // Mettre à jour l'état local
                setCategories(prev => [...prev, newCategory]);

                // Reset form
                setNewCategoryName('');
                setNewCategoryDescription('');
                setIsAddCategoryModalOpen(false);

                // Afficher un message de succès (si disponible)
                console.log('Catégorie ajoutée avec succès');
              } catch (error) {
                console.error('Erreur lors de l\'ajout de la catégorie:', error);
                // En cas d'erreur API, on peut quand même ajouter localement
                const newCategory: ProductCategoryItem = {
                  id: Date.now(),
                  name: newCategoryName.trim(),
                  description: newCategoryDescription.trim(),
                  active: true,
                  createdAt: new Date().toISOString()
                };
                setCategories(prev => [...prev, newCategory]);
                setNewCategoryName('');
                setNewCategoryDescription('');
                setIsAddCategoryModalOpen(false);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom de la catégorie *</label>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="ex: Yaourts glacés"
                    className="w-full p-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description (optionnel)</label>
                  <textarea
                    value={newCategoryDescription}
                    onChange={(e) => setNewCategoryDescription(e.target.value)}
                    placeholder="Décrivez la catégorie..."
                    className="w-full p-2 border border-border rounded-lg h-20 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCategoryModalOpen(false);
                    setNewCategoryName('');
                    setNewCategoryDescription('');
                  }}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={!newCategoryName.trim()}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}