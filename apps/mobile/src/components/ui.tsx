import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { STYLO_COLORS } from "@stylo/shared";

export function ScreenContainer({
  children,
  scroll = true,
  contentStyle,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  if (!scroll) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
        <View style={[styles.flexContent, contentStyle]}>{children}</View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, contentStyle]}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        showsVerticalScrollIndicator
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.headerBlock}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function EditorialCard({
  children,
  style,
  tinted = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tinted?: boolean;
}) {
  return (
    <View
      style={[
        styles.card,
        tinted ? styles.cardTinted : styles.cardWhite,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.primaryBtn,
        isDisabled && styles.btnDisabled,
        pressed && !isDisabled && styles.primaryBtnPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={STYLO_COLORS.white} size="small" />
      ) : (
        <Text style={styles.primaryBtnText}>{label}</Text>
      )}
    </Pressable>
  );
}

export function OutlineButton({
  label,
  onPress,
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.outlineBtn,
        disabled && styles.btnDisabled,
        pressed && !disabled && styles.outlineBtnPressed,
        style,
      ]}
    >
      <Text style={styles.outlineBtnText}>{label}</Text>
    </Pressable>
  );
}

export function FieldInput({
  label,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={STYLO_COLORS.textMuted}
        style={[styles.input, props.multiline && styles.inputMultiline]}
        {...props}
      />
    </View>
  );
}

export interface DropdownOption<T extends string = string> {
  label: string;
  value: T;
}

export function DropdownSelect<T extends string = string>({
  label,
  value,
  options,
  onChange,
  placeholder = "Select an option",
}: {
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (next: T) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View>
        <Pressable
          onPress={() => setOpen((prev) => !prev)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
          style={({ pressed }) => [
            styles.dropdownTrigger,
            open && styles.dropdownTriggerOpen,
            pressed && styles.dropdownTriggerPressed,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.dropdownValue,
              !selected && { color: STYLO_COLORS.textMuted },
            ]}
          >
            {selected?.label ?? placeholder}
          </Text>
          <Ionicons
            name={open ? "chevron-up" : "chevron-down"}
            size={16}
            color={STYLO_COLORS.primary}
          />
        </Pressable>

        {open ? (
          <View style={styles.dropdownMenu}>
            <ScrollView
              style={styles.dropdownList}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.dropdownOption,
                      idx > 0 && styles.dropdownOptionDivider,
                      isSelected && styles.dropdownOptionSelected,
                      pressed && styles.dropdownOptionPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        isSelected && styles.dropdownOptionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected ? (
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={STYLO_COLORS.primary}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function Chip({
  label,
  selected = false,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected ? styles.chipSelected : styles.chipIdle]}
    >
      <Text
        style={[
          styles.chipText,
          selected ? styles.chipTextSelected : styles.chipTextIdle,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "sage" | "blush" | "brown";
}) {
  const palette =
    tone === "sage"
      ? { bg: STYLO_COLORS.sageBg, text: STYLO_COLORS.sageText }
      : tone === "blush"
        ? { bg: STYLO_COLORS.blushBg, text: STYLO_COLORS.blushText }
        : tone === "brown"
          ? { bg: STYLO_COLORS.primary, text: STYLO_COLORS.white }
          : { bg: STYLO_COLORS.surfaceSubtle, text: STYLO_COLORS.primary };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.retryLink}>
          <Text style={styles.retryLinkText}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyView({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDesc}>{description}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton
          label={actionLabel}
          onPress={onAction}
          style={{ marginTop: 14, alignSelf: "center" }}
        />
      ) : null}
    </View>
  );
}

export function LoadingView({ label = "Loading…" }: { label?: string }) {
  return (
    <View style={styles.loadingBox}>
      <ActivityIndicator color={STYLO_COLORS.primary} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: STYLO_COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  flexContent: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },
  headerBlock: {
    gap: 4,
    marginBottom: 4,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.6,
    textTransform: "uppercase",
    color: STYLO_COLORS.mutedBrown,
  },
  title: {
    fontSize: 26,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: STYLO_COLORS.textMuted,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    padding: 16,
    gap: 12,
    shadowColor: "#3b2112",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
  },
  cardWhite: {
    backgroundColor: "rgba(255, 252, 248, 0.82)",
  },
  cardTinted: {
    backgroundColor: "rgba(252, 248, 243, 0.86)",
  },
  primaryBtn: {
    backgroundColor: STYLO_COLORS.primary,
    borderWidth: 1,
    borderColor: STYLO_COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  primaryBtnPressed: {
    backgroundColor: STYLO_COLORS.primaryHover,
  },
  primaryBtnText: {
    color: STYLO_COLORS.white,
    fontSize: 14,
    fontWeight: "600",
  },
  outlineBtn: {
    backgroundColor: STYLO_COLORS.surface,
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  outlineBtnPressed: {
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  outlineBtnText: {
    color: STYLO_COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  btnDisabled: {
    opacity: 0.55,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
    letterSpacing: 0.4,
  },
  input: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: STYLO_COLORS.text,
  },
  inputMultiline: {
    minHeight: 84,
    textAlignVertical: "top",
  },
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 44,
  },
  dropdownTriggerOpen: {
    borderColor: STYLO_COLORS.primary,
  },
  dropdownTriggerPressed: {
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  dropdownValue: {
    flex: 1,
    fontSize: 14,
    color: STYLO_COLORS.text,
  },
  dropdownMenu: {
    marginTop: -1,
    borderWidth: 1,
    borderColor: STYLO_COLORS.primary,
    backgroundColor: STYLO_COLORS.white,
    maxHeight: 220,
    elevation: 4,
    shadowColor: "#26150c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  dropdownList: {
    maxHeight: 218,
  },
  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dropdownOptionDivider: {
    borderTopWidth: 1,
    borderTopColor: STYLO_COLORS.border,
  },
  dropdownOptionSelected: {
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  dropdownOptionPressed: {
    backgroundColor: "#efe7de",
  },
  dropdownOptionText: {
    flex: 1,
    fontSize: 14,
    color: STYLO_COLORS.text,
  },
  dropdownOptionTextSelected: {
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipSelected: {
    backgroundColor: STYLO_COLORS.primary,
    borderColor: STYLO_COLORS.primary,
  },
  chipIdle: {
    backgroundColor: STYLO_COLORS.surface,
    borderColor: STYLO_COLORS.borderStrong,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "500",
  },
  chipTextSelected: {
    color: STYLO_COLORS.white,
  },
  chipTextIdle: {
    color: STYLO_COLORS.primary,
  },
  badge: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  errorBox: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.dangerBorder,
    backgroundColor: STYLO_COLORS.dangerBg,
    padding: 12,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    color: STYLO_COLORS.dangerText,
    lineHeight: 18,
  },
  retryLink: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: STYLO_COLORS.dangerText,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  retryLinkText: {
    fontSize: 12,
    fontWeight: "600",
    color: STYLO_COLORS.dangerText,
  },
  emptyBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 13,
    color: STYLO_COLORS.textMuted,
    textAlign: "center",
    lineHeight: 19,
  },
  loadingBox: {
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: STYLO_COLORS.textMuted,
  },
});
