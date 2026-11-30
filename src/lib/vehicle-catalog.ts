import type { Make, Model } from "@/types/models";

export interface CatalogSelection {
    vehicleTypeId?: string;
    makeId?: string;
}

function matchesType(model: Model, { vehicleTypeId }: CatalogSelection): boolean {
    return !vehicleTypeId || model.vehicle_type?.id === vehicleTypeId;
}

function uniqueById<T extends { id: string }>(items: T[]): T[] {
    return [...new Map(items.map((item) => [item.id, item])).values()];
}

export function makesOf(models: Model[], selection: CatalogSelection): Make[] {
    const makes = models.filter((model) => matchesType(model, selection)).map((model) => model.make);
    return uniqueById(makes).sort((a, b) => a.make_name.localeCompare(b.make_name));
}

export function modelsOf(models: Model[], selection: CatalogSelection): Model[] {
    return models
        .filter((model) => matchesType(model, selection) && model.make?.id === selection.makeId)
        .sort((a, b) => a.name.localeCompare(b.name));
}

export function selectionOfModel(model?: Model): CatalogSelection {
    return {
        vehicleTypeId: model?.vehicle_type?.id,
        makeId: model?.make?.id,
    };
}
