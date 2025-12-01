declare class DeliveryZoneRepository {
    findAllActive(): Promise<({
        quartiers: {
            id: number;
            zoneLivraisonId: number;
            nom: string;
        }[];
    } & {
        id: number;
        fraisLivraison: number;
        creeLe: Date;
        nom: string;
        active: boolean;
        tempsEstime: string;
    })[]>;
    findById(id: number): Promise<({
        quartiers: {
            id: number;
            zoneLivraisonId: number;
            nom: string;
        }[];
    } & {
        id: number;
        fraisLivraison: number;
        creeLe: Date;
        nom: string;
        active: boolean;
        tempsEstime: string;
    }) | null>;
    create(data: {
        nom: string;
        fraisLivraison: number;
        tempsEstime: string;
        quartiers?: string[];
    }): Promise<{
        quartiers: {
            id: number;
            zoneLivraisonId: number;
            nom: string;
        }[];
    } & {
        id: number;
        fraisLivraison: number;
        creeLe: Date;
        nom: string;
        active: boolean;
        tempsEstime: string;
    }>;
    update(id: number, data: {
        nom?: string;
        fraisLivraison?: number;
        tempsEstime?: string;
        active?: boolean;
    }): Promise<{
        quartiers: {
            id: number;
            zoneLivraisonId: number;
            nom: string;
        }[];
    } & {
        id: number;
        fraisLivraison: number;
        creeLe: Date;
        nom: string;
        active: boolean;
        tempsEstime: string;
    }>;
    delete(id: number): Promise<{
        id: number;
        fraisLivraison: number;
        creeLe: Date;
        nom: string;
        active: boolean;
        tempsEstime: string;
    }>;
}
declare const _default: DeliveryZoneRepository;
export default _default;
//# sourceMappingURL=deliveryZone.repository.d.ts.map