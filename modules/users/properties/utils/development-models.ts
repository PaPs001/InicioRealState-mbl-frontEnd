import type { DevelopmentModel } from "../types/Development/development.model";

type ModelPrices = Pick<DevelopmentModel, "minPrice" | "maxPrice" | "price">;

const validPrice = (value: number | null): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

export function getCheapestModelIndex(models: ModelPrices[]): number | null {
  let selected: { index: number; minimum: number; maximum: number } | null =
    null;
  for (const [index, model] of models.entries()) {
    const minimum =
      validPrice(model.minPrice) ??
      validPrice(model.maxPrice) ??
      validPrice(model.price);
    if (minimum === null) continue;
    const maximum = validPrice(model.maxPrice) ?? minimum;
    if (
      !selected ||
      minimum < selected.minimum ||
      (minimum === selected.minimum && maximum < selected.maximum)
    ) {
      selected = { index, minimum, maximum };
    }
  }
  return selected?.index ?? null;
}
