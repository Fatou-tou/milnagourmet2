import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';
const prisma = new PrismaClient();
class HeroService {
    async getHeroData() {
        try {
            const hero = await prisma.sectionHero.findFirst({
                include: {
                    caracteristiques: {
                        orderBy: { ordre: 'asc' }
                    }
                }
            });
            if (!hero) {
                throw new AppError('Données Hero non trouvées', 404);
            }
            return {
                title: hero.titre,
                subtitle: hero.sousTitre,
                badge: hero.badge,
                features: hero.caracteristiques.map(feature => ({
                    title: feature.titre,
                    description: feature.description
                }))
            };
        }
        catch (error) {
            console.error('Erreur lors de la récupération des données Hero:', error);
            throw error;
        }
    }
}
export default new HeroService();
//# sourceMappingURL=hero.service.js.map