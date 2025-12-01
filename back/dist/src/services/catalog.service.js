import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';
const prisma = new PrismaClient();
class CatalogService {
    async getCatalogSectionData() {
        try {
            const catalog = await prisma.sectionCatalogue.findFirst();
            if (!catalog) {
                throw new AppError('Données Catalogue non trouvées', 404);
            }
            return {
                title: catalog.titre,
                description: catalog.description,
                creationTitle: catalog.titreCreation,
                creationDescription: catalog.descriptionCreation,
                creationButtonText: catalog.boutonCreation,
                emptyMessage: catalog.messageVide,
                emptySubMessage: catalog.messageVideSecondaire
            };
        }
        catch (error) {
            console.error('Erreur lors de la récupération des données Catalogue:', error);
            throw error;
        }
    }
}
export default new CatalogService();
//# sourceMappingURL=catalog.service.js.map