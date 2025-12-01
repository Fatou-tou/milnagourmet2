import orderRepository from '../repository/order.repository.js';
import { jsonResponse, AppError } from '../utils/index.js';
import { StatusCodes } from 'http-status-codes';
class OrderController {
    // Créer une nouvelle commande
    async create(req, res, next) {
        try {
            const orderData = req.body;
            // Adapter les données du frontend au format de la base de données
            const dbOrderData = {
                utilisateurId: orderData.customer ? parseInt(orderData.customer.id) : undefined,
                nomClient: orderData.customer?.name || 'Client anonyme',
                telephoneClient: orderData.customer?.phone || 'Non spécifié',
                montantTotal: orderData.total,
                fraisLivraison: orderData.deliveryFee || 0,
                notes: orderData.notes || '',
                elements: orderData.items.map(item => ({
                    produitId: parseInt(item.id),
                    quantite: item.quantity,
                    prix: item.price
                }))
            };
            const order = await orderRepository.create(dbOrderData);
            // Vider le panier de l'utilisateur après la création de la commande
            if (dbOrderData.utilisateurId) {
                const cartService = (await import('../services/cart.service.js')).default;
                await cartService.clearCart(dbOrderData.utilisateurId);
            }
            // Adapter la réponse pour le frontend
            const adaptedOrder = {
                id: order.id.toString(),
                customer: order.utilisateur ? {
                    id: order.utilisateur.id.toString(),
                    name: order.utilisateur.nomComplet,
                    phone: order.utilisateur.telephone,
                    email: 'Non spécifié'
                } : null,
                items: (order.elements ?? []).map(element => ({
                    id: element.produitId.toString(),
                    name: element.produit?.nom || '',
                    description: element.produit?.description || '',
                    price: element.prix,
                    quantity: element.quantite,
                    image: element.produit?.image || ''
                })),
                total: order.montantTotal,
                status: order.statut.toLowerCase(),
                date: order.creeLe.toISOString(),
                notes: order.notes || '',
                deliveryZone: order.zoneLivraison ? {
                    id: order.zoneLivraison.id.toString(),
                    name: order.zoneLivraison.nom,
                    deliveryFee: order.zoneLivraison.fraisLivraison,
                    estimatedTime: order.zoneLivraison.tempsEstime
                } : null,
                deliveryPerson: order.livreur ? {
                    id: order.livreur.id.toString(),
                    name: order.livreur.nom,
                    phone: order.livreur.telephone
                } : null
            };
            res.status(StatusCodes.CREATED).json(jsonResponse({
                status: 'success',
                message: 'Commande créée avec succès',
                data: adaptedOrder
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Récupérer toutes les commandes
    async getAll(req, res, next) {
        try {
            const orders = await orderRepository.findAll();
            // Adapter les données pour le frontend
            const adaptedOrders = orders.map(order => ({
                id: order.id.toString(),
                customer: order.utilisateur ? {
                    id: order.utilisateur.id.toString(),
                    name: order.utilisateur.nomComplet,
                    phone: order.utilisateur.telephone,
                    email: 'Non spécifié'
                } : {
                    name: order.nomClient,
                    phone: order.telephoneClient
                },
                items: (order.elements ?? []).map(element => ({
                    id: element.produitId.toString(),
                    name: element.produit?.nom || '',
                    description: element.produit?.description || '',
                    price: element.prix,
                    quantity: element.quantite,
                    image: element.produit?.image || ''
                })),
                total: order.montantTotal,
                status: order.statut.toLowerCase(),
                date: order.creeLe.toISOString(),
                notes: order.notes || '',
                deliveryZone: order.zoneLivraison ? {
                    id: order.zoneLivraison.id.toString(),
                    name: order.zoneLivraison.nom,
                    deliveryFee: order.zoneLivraison.fraisLivraison,
                    estimatedTime: order.zoneLivraison.tempsEstime
                } : null,
                deliveryPerson: order.livreur ? {
                    id: order.livreur.id.toString(),
                    name: order.livreur.nom,
                    phone: order.livreur.telephone
                } : null
            }));
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Commandes récupérées avec succès',
                data: adaptedOrders
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Récupérer une commande par ID
    async getById(req, res, next) {
        try {
            const idParam = req.params.id;
            if (!idParam) {
                throw new AppError('ID de commande manquant', StatusCodes.BAD_REQUEST);
            }
            const id = parseInt(idParam);
            if (isNaN(id)) {
                throw new AppError('ID de commande invalide', StatusCodes.BAD_REQUEST);
            }
            const order = await orderRepository.findById(id);
            if (!order) {
                throw new AppError('Commande non trouvée', StatusCodes.NOT_FOUND);
            }
            // Adapter les données pour le frontend
            const adaptedOrder = {
                id: order.id.toString(),
                customer: order.utilisateur ? {
                    id: order.utilisateur.id.toString(),
                    name: order.utilisateur.nomComplet,
                    phone: order.utilisateur.telephone,
                    email: 'Non spécifié'
                } : {
                    name: order.nomClient,
                    phone: order.telephoneClient
                },
                items: (order.elements ?? []).map(element => ({
                    id: element.produitId.toString(),
                    name: element.produit?.nom || '',
                    description: element.produit?.description || '',
                    price: element.prix,
                    quantity: element.quantite,
                    image: element.produit?.image || ''
                })),
                total: order.montantTotal,
                status: order.statut.toLowerCase(),
                date: order.creeLe.toISOString(),
                notes: order.notes || '',
                deliveryZone: order.zoneLivraison ? {
                    id: order.zoneLivraison.id.toString(),
                    name: order.zoneLivraison.nom,
                    deliveryFee: order.zoneLivraison.fraisLivraison,
                    estimatedTime: order.zoneLivraison.tempsEstime
                } : null,
                deliveryPerson: order.livreur ? {
                    id: order.livreur.id.toString(),
                    name: order.livreur.nom,
                    phone: order.livreur.telephone
                } : null
            };
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Commande récupérée avec succès',
                data: adaptedOrder
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Mettre à jour le statut d'une commande
    async updateStatus(req, res, next) {
        try {
            const idParam = req.params.id;
            if (!idParam) {
                throw new AppError('ID de commande manquant', StatusCodes.BAD_REQUEST);
            }
            const id = parseInt(idParam);
            if (isNaN(id)) {
                throw new AppError('ID de commande invalide', StatusCodes.BAD_REQUEST);
            }
            const { status } = req.body;
            if (!status) {
                throw new AppError('Statut requis', StatusCodes.BAD_REQUEST);
            }
            const order = await orderRepository.updateStatus(id, status.toUpperCase());
            // Adapter les données pour le frontend
            const adaptedOrder = {
                id: order.id.toString(),
                customer: order.utilisateur ? {
                    id: order.utilisateur.id.toString(),
                    name: order.utilisateur.nomComplet,
                    phone: order.utilisateur.telephone,
                    email: 'Non spécifié'
                } : {
                    name: order.nomClient,
                    phone: order.telephoneClient
                },
                items: (order.elements ?? []).map(element => ({
                    id: element.produitId.toString(),
                    name: element.produit?.nom || '',
                    description: element.produit?.description || '',
                    price: element.prix,
                    quantity: element.quantite,
                    image: element.produit?.image || ''
                })),
                total: order.montantTotal,
                status: order.statut.toLowerCase(),
                date: order.creeLe.toISOString(),
                notes: order.notes || '',
                deliveryZone: order.zoneLivraison ? {
                    id: order.zoneLivraison.id.toString(),
                    name: order.zoneLivraison.nom,
                    deliveryFee: order.zoneLivraison.fraisLivraison,
                    estimatedTime: order.zoneLivraison.tempsEstime
                } : null,
                deliveryPerson: order.livreur ? {
                    id: order.livreur.id.toString(),
                    name: order.livreur.nom,
                    phone: order.livreur.telephone
                } : null
            };
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Statut de la commande mis à jour avec succès',
                data: adaptedOrder
            }));
        }
        catch (error) {
            next(error);
        }
    }
}
export default new OrderController();
//# sourceMappingURL=order.controller.js.map