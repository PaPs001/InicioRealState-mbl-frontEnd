import { StyleSheet } from "react-native";
import { generalColors } from "@/theme";

export const styles = StyleSheet.create({
  list: {
    gap: 6
  },
  templateItem: {
    
  },
  state: { paddingVertical: 24, alignItems: "center", gap: 16 },
  message: {
    color: generalColors.textMuted,
    fontSize: 15,
    textAlign: "center",
  },
  error: { color: generalColors.error, fontSize: 15, textAlign: "center" },
  retry: {
    backgroundColor: generalColors.greenTitle,
    borderRadius: 10,
    padding: 12,
  },
  retryText: { color: generalColors.white, fontWeight: "600" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderColor: generalColors.border,
    borderRadius: 12,
    backgroundColor: generalColors.surface,
    gap: 12,
  },
  pressed: { backgroundColor: generalColors.surfaceSoft },
  copy: { flex: 1, gap: 6 },
  name: { color: generalColors.greenTitle, fontSize: 17, fontWeight: "600" },
  dates: { color: generalColors.textMuted, fontSize: 13 },
  badge: { color: generalColors.greenTitle, fontSize: 12, fontWeight: "600" },
});
