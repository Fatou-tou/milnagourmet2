import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
class DeliveryZoneRepository {
    async findAllActive() {
        return await prisma.zoneLivraison.findMany({
            where: {
                active: true
            },
            include: {
                quartiers: true
            },
            orderBy: {
                nom: 'asc'
            }
        });
    }
    async findById(id) {
        return await prisma.zoneLivraison.findUnique({
            where: { id },
            include: {
                quartiers: true
            }
        });
    }
    async create(data) {
        return await prisma.zoneLivraison.create({
            data: {
                nom: data.nom,
                fraisLivraison: data.fraisLivraison,
                tempsEstime: data.tempsEstime,
                quartiers: data.quartiers ? {
                    create: data.quartiers.map(nom => ({ nom }))
                } : undefined
            },
            include: {
                quartiers: true
            }
        });
    }
    async update(id, data) {
        return await prisma.zoneLivraison.update({
            where: { id },
            data,
            include: {
                quartiers: true
            }
        });
    }
    async delete(id) {
        return await prisma.zoneLivraison.delete({
            where: { id }
        });
    }
}
export default new DeliveryZoneRepository();
//# sourceMappingURL=deliveryZone.repository.js.map