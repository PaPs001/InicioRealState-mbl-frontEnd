import { StyleSheet } from "react-native";
import { platformLineHeight, textSize } from "@/theme/typography";

export const styles = StyleSheet.create({
  content: {
    flexDirection: "row",
    paddingHorizontal: 5,
    gap: 10,
  },
  card: {
    width: 100,
    alignItems: "center",
    gap: 5,
  },
  image: {
    width: "100%",
    height: 80,
    borderRadius: 12,
  },
  label: {
    fontSize: textSize.body - 2,
    lineHeight: platformLineHeight(18),
    textAlign: "center",
  },
});
