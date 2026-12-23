import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { AppModal } from "@/components/AppModal";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { deleteLeads, setBackendLeadV2Status, updateBackendLeadV2Record, type UpdateBackendLeadV2Payload } from "@/lib/api";
import { getSelectedLeadInformation } from "@/lib/api/endpoints/leads";
import type { SelectedLead, LeadCard } from "../../types/leads.model";
import { LeadFormModal, LeadFormField, LeadOptionField } from "../LeadFormModal";
import { LEAD_TRACKING_STATUSES, isLeadTrackingStatus, isLeadStatus } from "../../constants/lead-tracking-statuses";
import { getLeadCreateOptionalError } from "../../utils/lead-create";
import { getLeadCreateProperty } from "../../services/lead-create-property";

type Props = { lead: LeadCard; onClose: () => void; onChanged: () => Promise<void> };

export function LeadActionsModal(props: Props) {
  const { authToken } = useSessionDomain();
  const [record, setRecord] = useState<{ lead: SelectedLead; token: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setRecord(null);
    setError(null);
    if (!authToken) { setError("Tu sesión no está disponible."); return; }
    void getSelectedLeadInformation(authToken, props.lead.id, controller.signal, true).then(
      (lead) => { if (!controller.signal.aborted) setRecord({ lead, token: authToken }); },
      () => { if (!controller.signal.aborted) setError("No se pudo cargar la información del lead."); },
    );
    return () => controller.abort();
  }, [authToken, props.lead.id, attempt]);
  if (record?.lead.id === props.lead.id && record.token === authToken) {
    return <LoadedLeadActionsModal {...props} lead={record.lead} />;
  }
  return (
    <AppModal visible onClose={props.onClose} title="Opciones del lead" subtitle={props.lead.name} showCloseButton>
      {error ? <View style={styles.actions}>
        <Text style={styles.error} accessibilityRole="alert">{error}</Text>
        <Pressable style={styles.button} onPress={() => setAttempt((value) => value + 1)}>
          <Text style={styles.buttonText}>Reintentar</Text>
        </Pressable>
      </View> : <ActivityIndicator accessibilityLabel="Cargando información del lead" />}
    </AppModal>
  );
}

function getForm(lead: SelectedLead) {
  return {
    fullName: lead.name, phone: lead.phone, email: lead.email, origin: lead.origin, agent: lead.agent,
    operation: lead.operation || lead.rawOperation,
    propertyOfInterestId: lead.property?.id || "",
    status: LEAD_TRACKING_STATUSES.find((value) => isLeadStatus(lead.status, value)) || lead.status,
    minimumBudget: lead.minimumBudget, maxinumBudget: lead.maxinumBudget,
    lastContactDate: lead.lastContactDate || "", firstContact: lead.firstContact || "",
    birthDate: lead.birthDate || "", startDate: lead.startDate || "",
    prototipe: lead.prototype, interestDevelopment: lead.interestDevelopment,
    nationality: lead.nationality, interestZone: lead.interestZone,
    age: lead.age == null ? "" : String(lead.age), budget: lead.budget, typePayment: lead.typePayment,
  };
}

function LoadedLeadActionsModal({ lead, onClose, onChanged }: Omit<Props, "lead"> & { lead: SelectedLead }) {
  const { authToken } = useSessionDomain();
  const initial = useMemo(() => getForm(lead), [lead]);
  const [form, setForm] = useState(initial);
  const [mode, setMode] = useState<"menu" | "delete" | "edit" | "status">("menu");
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const update = (key: keyof typeof form, value: string) => setForm((previous) => ({ ...previous, [key]: value }));
  const navigate = (next: typeof mode) => { setError(null); setMode(next); };
  const submit = async () => {
    if (saving.current) return;
    setError(null);
    if (!authToken) { setError("Tu sesión no está disponible."); return; }
    if (mode === "edit") {
      if (!form.fullName.trim()) { setError("Escribe el nombre del lead."); return; }
      const optionalError = getLeadCreateOptionalError(form);
      if (optionalError) { setError(optionalError); return; }
    }
    if ((mode === "status" || form.status !== initial.status) && !isLeadTrackingStatus(form.status)) {
      setError("Selecciona uno de los estatus disponibles."); return;
    }
    saving.current = true;
    setBusy(true);
    try {
      if (mode === "delete") {
        await deleteLeads([{ name: lead.name, leadId: lead.id, notionId: lead.leadNotionId }], authToken);
      } else if (mode === "status") {
        if (!isLeadTrackingStatus(form.status)) return;
        await setBackendLeadV2Status(lead.id, { newStatus: form.status }, authToken);
      } else {
        const payload: UpdateBackendLeadV2Payload = {};
        for (const key of [
          "fullName", "phone", "email", "origin", "agent", "operation", "minimumBudget", "maxinumBudget",
          "firstContact", "birthDate", "startDate", "prototipe", "interestDevelopment", "nationality",
          "interestZone", "age", "budget", "typePayment",
        ] as const) {
          if (form[key] !== initial[key]) payload[key] = form[key].trim();
        }
        if (form.status !== initial.status && isLeadTrackingStatus(form.status)) payload.status = form.status;
        if (form.lastContactDate !== initial.lastContactDate) payload.lastContactDate = form.lastContactDate || null;
        if (form.propertyOfInterestId !== initial.propertyOfInterestId && form.propertyOfInterestId) {
          payload.property = await getLeadCreateProperty(form.propertyOfInterestId, authToken);
        }
        if (Object.keys(payload).length) await updateBackendLeadV2Record(lead.id, payload, authToken);
      }
      await onChanged();
      onClose();
    } catch (cause) {
      const message = cause && typeof cause === "object" && "message" in cause ? cause.message : undefined;
      setError(typeof message === "string" && message.trim() ? message : "No se pudieron guardar los cambios. Intenta nuevamente.");
    } finally { saving.current = false; setBusy(false); }
  };
  const action = (label: string, onPress: () => void, danger = false, disabled = false) => (
    <Pressable accessibilityRole="button" disabled={busy || disabled} onPress={onPress}
      style={[styles.button, danger && styles.danger, (busy || disabled) && styles.disabled]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
  const statusPicker = <LeadOptionField label="Estatus"
    options={LEAD_TRACKING_STATUSES.map((value) => ({ label: value, value }))}
    selectedValue={form.status} onSelect={(value) => update("status", value)} />;
  if (mode === "edit") {
    return (
      <LeadFormModal
        visible
        title="Editar lead"
        subtitle={lead.name}
        submitLabel="Guardar cambios"
        form={form}
        isFormValid={Boolean(form.fullName.trim())}
        isSubmitting={busy}
        error={error}
        onClose={onClose}
        onBack={() => navigate("menu")}
        onSubmit={() => { void submit(); }}
        onUpdateField={update}
        allowClearProperty={false}
        propertyName={form.propertyOfInterestId === initial.propertyOfInterestId ? lead.property?.name : undefined}
        allowClearLastContact
        optionalFields={<>
          <LeadFormField label="Nombre del asesor" placeholder="Nombre del asesor"
            value={form.agent} editable={!busy} onChangeText={(value) => update("agent", value)} />
          <LeadFormField label="Presupuesto registrado" placeholder="Presupuesto registrado"
            value={form.budget} editable={!busy} onChangeText={(value) => update("budget", value)} />
          <LeadFormField label="Forma de pago" placeholder="Forma de pago"
            value={form.typePayment} editable={!busy} onChangeText={(value) => update("typePayment", value)} />
        </>}
      />
    );
  }
  return (
    <AppModal visible onClose={onClose} closeDisabled={busy} position="bottom" animationType="slide"
      size="medium" scrollable keyboardAvoiding showCloseButton
      title={mode === "menu" ? "Opciones del lead" : mode === "delete" ? "Eliminar lead" : "Cambiar status"}
      subtitle={lead.name} onBack={mode !== "menu" && !busy ? () => navigate("menu") : undefined}
      footer={mode !== "menu" ? <View style={styles.actions}>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {action(busy ? "Guardando..." : mode === "delete" ? "Sí, eliminar lead" : "Guardar cambios",
          () => { void submit(); }, mode === "delete", mode === "status" && !isLeadTrackingStatus(form.status))}
        {action("Cancelar", onClose)}
      </View> : undefined}>
      <View pointerEvents={busy ? "none" : "auto"} style={styles.actions}>
        {mode === "menu" ? <>
          {action("Eliminar lead", () => navigate("delete"), true)}
          {action("Editar lead", () => navigate("edit"))}
          {action("Cambiar status", () => navigate("status"))}
        </> : mode === "delete" ? <Text>¿Quieres eliminar a {lead.name}? Esta acción no se puede deshacer.</Text>
          : statusPicker}
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 12 },
  button: { backgroundColor: "#0f362b", borderRadius: 12, padding: 14, alignItems: "center", minHeight: 44 },
  buttonText: { color: "white", fontWeight: "600" },
  danger: { backgroundColor: "#ba544a" },
  disabled: { opacity: 0.5 },
  error: { color: "#ba544a" },
});
