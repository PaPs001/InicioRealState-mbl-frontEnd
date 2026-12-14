import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { AppModal } from "@/components/AppModal";
import { styles } from "../styles/LeadCreateModal.styles";

type LeadChoiceFieldProps = {
  label: string;
  value: string;
  options: readonly string[];
  disabled: boolean;
  onSelect: (value: string) => void;
};

export function LeadChoiceField({
  label,
  value,
  options,
  disabled,
  onSelect,
}: LeadChoiceFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.choiceField}>
      <Text style={styles.formLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.choiceButton}
        activeOpacity={0.85}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        accessibilityState={{ expanded: isOpen, disabled }}
        onPress={() => setIsOpen(true)}
      >
        <Text style={styles.choiceValue} numberOfLines={1}>
          {value}
        </Text>
        <ChevronDown size={17} color="#0f362b" />
      </TouchableOpacity>
      <AppModal
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        size="small"
        position="center"
        showCloseButton
        scrollable
      >
        <View style={styles.choiceOptions}>
          {options.map((option) => {
            const selected = option === value;
            return (
              <TouchableOpacity
                key={option}
                style={[
                  styles.choiceOption,
                  selected && styles.formOptionButtonActive,
                ]}
                activeOpacity={0.85}
                disabled={disabled}
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled }}
                onPress={() => {
                  onSelect(option);
                  setIsOpen(false);
                }}
              >
                <Text
                  style={[
                    styles.choiceValue,
                    selected && styles.formOptionTextActive,
                  ]}
                >
                  {option}
                </Text>
                {selected && <Check size={17} color="#ffffff" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </AppModal>
    </View>
  );
}
