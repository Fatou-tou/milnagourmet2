import productRepository from '../repository/product.repository.js';
import { ProductCreateSchema, ProductUpdateSchema } from '../validator/product.schema.js';
class ProductService {
    productRepository = productRepository;
    async create(data) {
        try {
            // Validation des données
            const validatedData = ProductCreateSchema.parse(data);
            const product = await productRepository.create(validatedData);
            console.log(`Produit créé avec succès: ${product.nom}`);
            // Transformer les données pour correspondre à l'interface front-end
            return this.transformProduct(product);
        }
        catch (error) {
            console.error('Erreur dans le service lors de la création du produit:', error);
            throw error;
        }
    }
    async findAll() {
        try {
            const products = await productRepository.findAll();
            console.log(`${products.length} produits récupérés`);
            // Transformer les données pour correspondre à l'interface front-end
            const transformedProducts = products.map(product => this.transformProduct(product));
            return transformedProducts;
        }
        catch (error) {
            console.error('Erreur dans le service lors de la récupération des produits:', error);
            throw error;
        }
    }
    async findById(id) {
        try {
            const product = await productRepository.findById(id);
            if (!product) {
                console.log(`Produit avec l'ID ${id} non trouvé`);
                return null;
            }
            console.log(`Produit trouvé: ${product.nom}`);
            return this.transformProduct(product);
        }
        catch (error) {
            console.error('Erreur dans le service lors de la récupération du produit:', error);
            throw error;
        }
    }
    async update(id, data) {
        try {
            // Validation des données
            const validatedData = ProductUpdateSchema.parse(data);
            // Vérifier si le produit existe
            const existingProduct = await productRepository.findById(id);
            if (!existingProduct) {
                throw new Error('Produit non trouvé');
            }
            const product = await productRepository.update(id, validatedData);
            console.log(`Produit mis à jour avec succès: ${product.nom}`);
            // Transformer les données pour correspondre à l'interface front-end
            return this.transformProduct(product);
        }
        catch (error) {
            console.error('Erreur dans le service lors de la mise à jour du produit:', error);
            throw error;
        }
    }
    async delete(id) {
        try {
            // Vérifier si le produit existe
            const existingProduct = await productRepository.findById(id);
            if (!existingProduct) {
                throw new Error('Produit non trouvé');
            }
            const product = await productRepository.delete(id);
            console.log(`Produit supprimé avec succès: ${product.nom}`);
            return this.transformProduct(product);
        }
        catch (error) {
            console.error('Erreur dans le service lors de la suppression du produit:', error);
            throw error;
        }
    }
    transformProduct(product) {
        // Trouver la promotion active la plus récente
        const activePromotion = product.promotions?.[0];
        return {
            id: product.id.toString(),
            name: product.nom,
            category: product.categorie.toLowerCase(),
            price: product.prix,
            description: product.description || '',
            image: product.image || '',
            available: product.disponible,
            archived: product.archive,
            promotion: activePromotion ? {
                active: activePromotion.active,
                discountType: activePromotion.typeReduction === 'POURCENTAGE' ? 'percentage' : 'fixed',
                discountValue: activePromotion.valeurReduction,
                startDate: activePromotion.dateDebut.toISOString(),
                endDate: activePromotion.dateFin.toISOString()
            } : undefined
        };
    }
}
export default new ProductService();
//# sourceMappingURL=product.service.js.map