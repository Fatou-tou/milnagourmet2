import productService from '../services/product.service.js';
import { jsonResponse, AppError } from '../utils/index.js';
import { StatusCodes } from 'http-status-codes';
class ProductController {
    productService = productService;
    // Créer un nouveau produit
    async create(req, res, next) {
        try {
            const product = await productService.create(req.body);
            res.status(StatusCodes.CREATED).json(jsonResponse({
                status: 'success',
                message: 'Produit créé avec succès',
                data: product
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Récupérer tous les produits
    async findAll(req, res, next) {
        try {
            const products = await productService.findAll();
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: `${products.length} produit(s) trouvé(s)`,
                data: products
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Récupérer un produit par ID
    async findById(req, res, next) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                throw new AppError('ID de produit invalide', StatusCodes.BAD_REQUEST);
            }
            const product = await productService.findById(id);
            if (!product) {
                throw new AppError('Produit non trouvé', StatusCodes.NOT_FOUND);
            }
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Produit trouvé',
                data: product
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Mettre à jour un produit
    async update(req, res, next) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                throw new AppError('ID de produit invalide', StatusCodes.BAD_REQUEST);
            }
            const product = await productService.update(id, req.body);
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Produit mis à jour avec succès',
                data: product
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Supprimer un produit
    async delete(req, res, next) {
        try {
            const id = parseInt(req.params.id);
            if (isNaN(id)) {
                throw new AppError('ID de produit invalide', StatusCodes.BAD_REQUEST);
            }
            const product = await productService.delete(id);
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Produit supprimé avec succès',
                data: product
            }));
        }
        catch (error) {
            next(error);
        }
    }
}
export default new ProductController();
//# sourceMappingURL=product.controller.js.map