import { getSelectedProperty } from "@/modules/users/properties/services/properties.service";
import type { LeadPropertyInput } from "../types/lead-create";

export async function getLeadCreateProperty(
  propertyId: string,
  token: string,
): Promise<LeadPropertyInput> {
  const property = await getSelectedProperty(propertyId, token);
  const id = property.id?.trim();
  const idNotion = property.notionId?.trim();
  const name = property.name?.trim();
  if (!id || !idNotion || !name) {
    throw new Error("No se pudieron obtener los datos de la propiedad. Selecciona otra propiedad o quita la selección.");
  }
  return { id, idNotion, name };
}
