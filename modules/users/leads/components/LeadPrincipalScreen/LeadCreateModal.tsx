import type { DuplicateCheckResult, DuplicateLeadCandidate } from "@/lib/api";
import { isLeadV2CreateFormValid, type LeadV2CreateForm } from "../../types";
import { LeadFormModal } from "../LeadFormModal";

type LeadCreateModalProps = {
  duplicateCheck: DuplicateCheckResult | null;
  onEdit: () => void;
  onConfirmDuplicate: () => void;
  onUseDuplicateLead: (candidate: DuplicateLeadCandidate) => void;
  createError: string | null;
  form: LeadV2CreateForm;
  isCreating: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onUpdateField: (field: keyof LeadV2CreateForm, value: string) => void;
  visible: boolean;
};

export function LeadCreateModal(props: LeadCreateModalProps) {
  return (
    <LeadFormModal
      {...props}
      error={props.createError}
      isSubmitting={props.isCreating}
      title="Agregar Nuevo Lead"
      subtitle="Creacion de lead de renta o venta"
      submitLabel="Guardar lead"
      isFormValid={isLeadV2CreateFormValid(props.form)}
    />
  );
}
