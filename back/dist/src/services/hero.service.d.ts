declare class HeroService {
    getHeroData(): Promise<{
        title: string;
        subtitle: string;
        badge: string;
        features: {
            title: string;
            description: string;
        }[];
    }>;
}
declare const _default: HeroService;
export default _default;
//# sourceMappingURL=hero.service.d.ts.map