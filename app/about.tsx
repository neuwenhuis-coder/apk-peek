import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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

export default function AboutScreen() {
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Return to APK inspector"
          onPress={goBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="arrow-back" size={19} color={COLORS.mint} />
          <Text style={styles.backLabel}>APK inspector</Text>
        </Pressable>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>ABOUT APK PEEK</Text>
          <Text style={styles.title}>
            Drop an APK in.{"\n"}Get the receipts.
          </Text>
          <Text style={styles.body}>
            Package name, version, min SDK, and every permission the thing dares
            to ask for — read straight off the manifest, on-device, in seconds.
          </Text>
          <Text style={styles.manusLine}>
            No uploads. No installs. No execution. Just the truth about what the
            file wants access to, and nothing leaving your phone.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardEyebrow}>PLAINLY STATED</Text>
          <Text style={styles.cardText}>
            A standalone, read-only Android APK inspector. Pick an APK from
            device storage to read its package name, version, minimum SDK, and
            declared permissions — entirely on-device.
          </Text>
        </View>

        <View style={styles.privacyCard}>
          <View style={styles.privacyHeading}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color={COLORS.mint}
            />
            <Text style={styles.privacyTitle}>Privacy and safety</Text>
          </View>
          <Text style={styles.privacyText}>
            APK metadata is read on-device; the app does not upload, install, or
            execute the selected APK. The Android configuration blocks network
            permission.
          </Text>
          <Text style={styles.privacyText}>
            The picker’s cached copy is deleted on a best-effort basis after
            inspection and handled read errors. If Android terminates the app
            mid-read, cleanup cannot run and the copy may remain until Android
            reclaims the app cache.
          </Text>
        </View>

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Minimum Android</Text>
            <Text style={styles.detailValue}>Android 8 (API 26)</Text>
          </View>
          <View style={styles.rule} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>What it reads</Text>
            <Text style={styles.detailValue}>APK manifest metadata</Text>
          </View>
          <View style={styles.rule} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Security analysis</Text>
            <Text style={styles.detailValue}>Not a malware scan</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={goBack}
          style={({ pressed }) => [
            styles.doneButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.doneLabel}>Back to inspector</Text>
          <Ionicons name="arrow-forward" size={18} color={COLORS.background} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 30 },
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
  hero: { marginTop: 26, marginBottom: 22 },
  eyebrow: {
    color: COLORS.mint,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.7,
    marginBottom: 10,
  },
  title: {
    color: COLORS.text,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  body: { color: COLORS.soft, fontSize: 15, lineHeight: 23, marginTop: 15 },
  manusLine: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 13,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 19,
    padding: 17,
    marginBottom: 14,
  },
  cardEyebrow: {
    color: COLORS.mint,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  cardText: { color: COLORS.soft, fontSize: 13, lineHeight: 20 },
  privacyCard: {
    backgroundColor: "#0F1E1F",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 19,
    padding: 17,
    marginBottom: 14,
  },
  privacyHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 9,
  },
  privacyTitle: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  privacyText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  details: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 19,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 13,
  },
  detailLabel: { color: COLORS.muted, fontSize: 12, flex: 1 },
  detailValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
    flex: 1,
    fontFamily: Platform.OS === "ios" ? undefined : "sans-serif-medium",
  },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.border },
  doneButton: {
    minHeight: 52,
    borderRadius: 15,
    paddingHorizontal: 17,
    marginTop: 4,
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
