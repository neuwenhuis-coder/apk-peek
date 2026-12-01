import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  background: "#0B1718",
  surface: "#142526",
  surfaceRaised: "#1B3031",
  border: "#294142",
  mint: "#9BE8C4",
  text: "#F2F3EA",
  muted: "#A7B8B2",
  soft: "#D5DED6",
};

export default function TokenScreen() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setToken("");
        setIsVisible(false);
      };
    }, []),
  );

  const leavePage = () => {
    setToken("");
    setIsVisible(false);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Return to APK inspector"
            onPress={leavePage}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="arrow-back" size={19} color={COLORS.mint} />
            <Text style={styles.backLabel}>APK inspector</Text>
          </Pressable>

          <View style={styles.hero}>
            <Text style={styles.eyebrow}>LOCAL UTILITY</Text>
            <Text style={styles.title}>Expo token</Text>
            <Text style={styles.subtitle}>
              Paste a token here if you need a temporary place to view or edit
              it.
            </Text>
          </View>

          <View style={styles.inputCard}>
            <View style={styles.cardHeading}>
              <View style={styles.lockIcon}>
                <Ionicons name="key-outline" size={19} color={COLORS.mint} />
              </View>
              <View style={styles.cardHeadingCopy}>
                <Text style={styles.cardTitle}>Token value</Text>
                <Text style={styles.cardCaption}>Hidden by default</Text>
              </View>
            </View>

            <View style={styles.inputShell}>
              <TextInput
                accessibilityLabel="Expo token input"
                accessibilityHint="The value remains on this screen and is not sent or saved."
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect={false}
                onChangeText={setToken}
                placeholder="Paste token here"
                placeholderTextColor={COLORS.muted}
                returnKeyType="done"
                secureTextEntry={!isVisible}
                selectionColor={COLORS.mint}
                spellCheck={false}
                style={styles.input}
                textContentType="none"
                value={token}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isVisible ? "Hide token" : "Show token"}
                onPress={() => setIsVisible((visible) => !visible)}
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={isVisible ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={COLORS.mint}
                />
              </Pressable>
            </View>

            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear token input"
                disabled={!token}
                onPress={() => {
                  setToken("");
                  setIsVisible(false);
                }}
                style={({ pressed }) => [
                  styles.clearButton,
                  pressed && styles.pressed,
                  !token && styles.disabled,
                ]}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={16}
                  color={token ? COLORS.soft : COLORS.muted}
                />
                <Text
                  style={[styles.clearLabel, !token && styles.disabledText]}
                >
                  Clear
                </Text>
              </Pressable>
              <Text style={styles.localLabel}>LOCAL ONLY</Text>
            </View>
          </View>

          <View style={styles.notice}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color={COLORS.mint}
            />
            <Text style={styles.noticeText}>
              This page does not connect to Expo, validate the token, save it,
              or send it anywhere. It is cleared when you leave this page.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={leavePage}
            style={({ pressed }) => [
              styles.doneButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.doneLabel}>Done</Text>
            <Ionicons
              name="arrow-forward"
              size={18}
              color={COLORS.background}
            />
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  keyboardView: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 30,
  },
  pressed: { opacity: 0.72 },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 42,
    paddingRight: 12,
  },
  backLabel: { color: COLORS.soft, fontSize: 13, fontWeight: "700" },
  hero: { marginTop: 25, marginBottom: 23 },
  eyebrow: {
    color: COLORS.mint,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.7,
    marginBottom: 10,
  },
  title: {
    color: COLORS.text,
    fontSize: 31,
    lineHeight: 37,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 11,
    maxWidth: 430,
  },
  inputCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 21,
    padding: 17,
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 16,
  },
  lockIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeadingCopy: { flex: 1 },
  cardTitle: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  cardCaption: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  inputShell: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#0F1E1F",
    paddingLeft: 13,
    paddingRight: 5,
  },
  input: {
    flex: 1,
    minHeight: 50,
    color: COLORS.text,
    fontSize: 13,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    paddingVertical: 10,
  },
  iconButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 11,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 4,
  },
  clearLabel: { color: COLORS.soft, fontSize: 12, fontWeight: "600" },
  disabled: { opacity: 0.5 },
  disabledText: { color: COLORS.muted },
  localLabel: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    marginTop: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#0F1E1F",
  },
  noticeText: { color: COLORS.muted, fontSize: 12, lineHeight: 18, flex: 1 },
  doneButton: {
    minHeight: 52,
    borderRadius: 15,
    paddingHorizontal: 17,
    marginTop: 18,
    backgroundColor: COLORS.mint,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  doneLabel: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
  },
});
