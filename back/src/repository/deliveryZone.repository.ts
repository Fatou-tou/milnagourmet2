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

  async findById(id: number) {
    return await prisma.zoneLivraison.findUnique({
      where: { id },
      include: {
        quartiers: true
      }
    });
  }

  async create(data: {
    nom: string;
    fraisLivraison: number;
    tempsEstime: string;
    quartiers?: string[];
  }) {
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

  async update(id: number, data: {
    nom?: string;
    fraisLivraison?: number;
    tempsEstime?: string;
    active?: boolean;
  }) {
    return await prisma.zoneLivraison.update({
      where: { id },
      data,
      include: {
        quartiers: true
      }
    });
  }

  async delete(id: number) {
    return await prisma.zoneLivraison.delete({
      where: { id }
    });
  }
}

export default new DeliveryZoneRepository();