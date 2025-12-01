declare class CatalogService {
    getCatalogSectionData(): Promise<{
        title: string;
        description: string;
        creationTitle: string;
        creationDescription: string;
        creationButtonText: string;
        emptyMessage: string;
        emptySubMessage: string;
    }>;
}
declare const _default: CatalogService;
export default _default;
//# sourceMappingURL=catalog.service.d.ts.map