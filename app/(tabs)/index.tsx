import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import * as FileSystem from "expo-file-system/legacy";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { inspectApk, type ApkMetadata } from "@/lib/apk-inspector";

const COLORS = {
  background: "#0B1718",
  surface: "#142526",
  surfaceRaised: "#1B3031",
  border: "#294142",
  mint: "#9BE8C4",
  mintDark: "#17352B",
  text: "#F2F3EA",
  muted: "#A7B8B2",
  soft: "#D5DED6",
  warning: "#F2C879",
  danger: "#F3A79A",
};

const MAX_APK_SIZE_BYTES = 150 * 1024 * 1024;

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text selectable style={styles.detailValue}>
        {value}
      </Text>
    </View>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIcon}>
        <Ionicons name="document-text-outline" size={23} color={COLORS.mint} />
      </View>
      <Text style={styles.emptyTitle}>Nothing inspected yet</Text>
      <Text style={styles.emptyCopy}>
        Choose an APK to see its package details and the permissions it requests.
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [metadata, setMetadata] = useState<ApkMetadata | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const chooseApk = async () => {
    if (Platform.OS !== "android") {
      setError("APK inspection is available in the Android app.");
      return;
    }

    setError(null);
    setBusy(true);
    let cachedCopy: File | null = null;

    try {
      const selection = await DocumentPicker.getDocumentAsync({
        type: ["application/vnd.android.package-archive", "application/octet-stream", "*/*"],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (selection.canceled) return;

      const asset = selection.assets[0];
      if (!asset) throw new Error("No file was selected. Please choose an APK and try again.");
      cachedCopy = new File(asset.uri);
      setFileName(asset.name);
      setMetadata(null);

      if (!cachedCopy.exists) throw new Error("The selected file is no longer available. Choose it again.");
      if (cachedCopy.size > MAX_APK_SIZE_BYTES) {
        throw new Error("This APK is larger than 150 MB. Choose a smaller APK to inspect on this device.");
      }

      const bytes = await cachedCopy.bytes();
      const result = inspectApk(bytes);
      setMetadata(result);
    } catch (caught) {
      setMetadata(null);
      setError(caught instanceof Error ? caught.message : "The APK could not be inspected.");
    } finally {
      if (cachedCopy && FileSystem.cacheDirectory && cachedCopy.uri.startsWith(FileSystem.cacheDirectory)) {
        try {
          cachedCopy.delete();
        } catch {
          // Cache cleanup is best-effort; inspection results do not depend on the temporary copy.
        }
      }
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topline}>
          <View style={styles.brandMark}>
            <Ionicons name="scan-outline" size={22} color={COLORS.background} />
          </View>
          <View style={styles.brandWords}>
            <Text style={styles.brandName}>APK PEEK</Text>
            <Text style={styles.brandCaption}>PACKAGE INSPECTOR</Text>
          </View>
          <View style={styles.versionPill}>
            <View style={styles.statusDot} />
            <Text style={styles.versionText}>ANDROID 8+</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.overline}>LOCAL FILE CHECK</Text>
          <Text style={styles.title}>Know what’s inside{`\n`}before you install.</Text>
          <Text style={styles.subtitle}>
            Read an APK’s identity, minimum Android version, and requested permissions on this device.
          </Text>
        </View>

        <View style={styles.pickerCard}>
          <View style={styles.cardHeading}>
            <View>
              <Text style={styles.cardEyebrow}>START AN INSPECTION</Text>
              <Text style={styles.cardTitle}>Choose an APK file</Text>
            </View>
            <Ionicons name="folder-open-outline" size={24} color={COLORS.mint} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose APK from device storage"
            disabled={busy}
            onPress={chooseApk}
            style={({ pressed }) => [styles.chooseButton, (pressed || busy) && styles.buttonPressed]}
          >
            {busy ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <Ionicons name="add" size={21} color={COLORS.background} />
            )}
            <Text style={styles.chooseButtonText}>{busy ? "Reading APK…" : "Choose APK"}</Text>
            {!busy && <Ionicons name="arrow-forward" size={18} color={COLORS.background} />}
          </Pressable>
          <View style={styles.localNote}>
            <Ionicons name="phone-portrait-outline" size={15} color={COLORS.mint} />
            <Text style={styles.localNoteText}>Your file stays on this device. Nothing is uploaded.</Text>
          </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open local Expo token entry"
            onPress={() => router.push("/token")}
            style={({ pressed }) => [styles.tokenCard, pressed && styles.buttonPressed]}
          >
            <View style={styles.tokenIcon}>
              <Ionicons name="key-outline" size={19} color={COLORS.mint} />
            </View>
            <View style={styles.tokenCopy}>
              <Text style={styles.tokenEyebrow}>LOCAL UTILITY</Text>
              <Text style={styles.tokenTitle}>Open token entry</Text>
              <Text style={styles.tokenDescription}>Paste a token locally. It is not saved or sent.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
          </Pressable>

          {error ? (
          <View accessibilityRole="alert" style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {!metadata && !error ? <EmptyState /> : null}

        {metadata ? (
          <View style={styles.results}>
            <View style={styles.resultsHeader}>
              <View>
                <Text style={styles.overline}>INSPECTION RESULT</Text>
                <Text style={styles.resultsTitle}>Package details</Text>
              </View>
              <View style={styles.completePill}>
                <Ionicons name="checkmark-circle" size={15} color={COLORS.mint} />
                <Text style={styles.completeText}>READ ONLY</Text>
              </View>
            </View>

            {fileName ? (
              <View style={styles.fileChip}>
                <Ionicons name="document-outline" size={16} color={COLORS.mint} />
                <Text numberOfLines={1} style={styles.fileName}>{fileName}</Text>
              </View>
            ) : null}

            <View style={styles.detailsCard}>
              <Text style={styles.sectionEyebrow}>IDENTITY</Text>
              <DetailRow label="Package name" value={metadata.packageName} />
              <View style={styles.separator} />
              <DetailRow label="Version" value={metadata.versionName ?? "Not specified"} />
              <View style={styles.separator} />
              <DetailRow label="Version code" value={metadata.versionCode ?? "Not specified"} />
              <View style={styles.separator} />
              <DetailRow label="Minimum SDK" value={metadata.minSdkVersion} />
            </View>

            <View style={styles.permissionCard}>
              <View style={styles.permissionHeader}>
                <View>
                  <Text style={styles.sectionEyebrow}>MANIFEST</Text>
                  <Text style={styles.permissionTitle}>Requested permissions</Text>
                </View>
                <View style={styles.countPill}>
                  <Text style={styles.countText}>{metadata.permissions.length}</Text>
                </View>
              </View>
              {metadata.permissions.length > 0 ? (
                metadata.permissions.map((permission) => (
                  <View key={permission} style={styles.permissionRow}>
                    <View style={styles.permissionBullet} />
                    <Text selectable style={styles.permissionName}>{permission}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noPermissions}>No requested permissions were found.</Text>
              )}
            </View>
            <Text style={styles.disclaimer}>
              This report reads manifest metadata only. It does not install or run the APK.
            </Text>
          </View>
        ) : null}

        <View style={styles.footer}>
          <View style={styles.footerRule} />
          <Text style={styles.footerText}>PRIVATE BY DESIGN · INSPECTED LOCALLY</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="About APK Peek"
            onPress={() => router.push("/about")}
            style={({ pressed }) => [styles.aboutLink, pressed && styles.buttonPressed]}
          >
            <Ionicons name="information-circle-outline" size={16} color={COLORS.mint} />
            <Text style={styles.aboutLinkText}>ABOUT APK PEEK</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 34 },
  topline: { flexDirection: "row", alignItems: "center", marginBottom: 34 },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  brandWords: { marginLeft: 11, flex: 1 },
  brandName: { color: COLORS.text, fontSize: 14, fontWeight: "800", letterSpacing: 1.8 },
  brandCaption: { color: COLORS.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.4, marginTop: 3 },
  versionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.mint },
  versionText: { color: COLORS.soft, fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  hero: { marginBottom: 24 },
  overline: { color: COLORS.mint, fontSize: 10, fontWeight: "800", letterSpacing: 1.7, marginBottom: 10 },
  title: { color: COLORS.text, fontSize: 31, lineHeight: 37, fontWeight: "800", letterSpacing: -0.8 },
  subtitle: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: 13, maxWidth: 430 },
  pickerCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  tokenCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    marginBottom: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#0F1E1F",
  },
  tokenIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  tokenCopy: { flex: 1 },
  tokenEyebrow: { color: COLORS.mint, fontSize: 9, fontWeight: "800", letterSpacing: 1.2, marginBottom: 4 },
  tokenTitle: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  tokenDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 15, marginTop: 4 },
  cardHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  cardEyebrow: { color: COLORS.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.4, marginBottom: 5 },
  cardTitle: { color: COLORS.text, fontSize: 17, fontWeight: "700" },
  chooseButton: {
    minHeight: 54,
    borderRadius: 15,
    paddingHorizontal: 16,
    backgroundColor: COLORS.mint,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  buttonPressed: { opacity: 0.74 },
  chooseButtonText: { color: COLORS.background, fontSize: 15, fontWeight: "800", flex: 1 },
  localNote: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 15 },
  localNoteText: { color: COLORS.muted, fontSize: 11, lineHeight: 16, flex: 1 },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    padding: 22,
    alignItems: "flex-start",
    backgroundColor: "#0F1E1F",
  },
  emptyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  emptyCopy: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  errorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#60423C",
    backgroundColor: "#291D1C",
    marginBottom: 16,
  },
  errorText: { color: COLORS.text, fontSize: 13, lineHeight: 19, flex: 1 },
  results: { gap: 13, marginTop: 4 },
  resultsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  resultsTitle: { color: COLORS.text, fontSize: 21, fontWeight: "800", letterSpacing: -0.3 },
  completePill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 16, backgroundColor: COLORS.mintDark },
  completeText: { color: COLORS.mint, fontSize: 8, fontWeight: "800", letterSpacing: 0.7 },
  fileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceRaised,
  },
  fileName: { flex: 1, color: COLORS.soft, fontSize: 12, fontWeight: "600" },
  detailsCard: { backgroundColor: COLORS.surface, borderRadius: 19, borderColor: COLORS.border, borderWidth: 1, padding: 16 },
  sectionEyebrow: { color: COLORS.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.5, marginBottom: 10 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12, paddingVertical: 11 },
  detailLabel: { color: COLORS.muted, fontSize: 12, flex: 0.8 },
  detailValue: { color: COLORS.text, fontSize: 12, fontWeight: "700", textAlign: "right", flex: 1.2 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: COLORS.border },
  permissionCard: { backgroundColor: COLORS.surface, borderRadius: 19, borderColor: COLORS.border, borderWidth: 1, padding: 16 },
  permissionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  permissionTitle: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  countPill: { minWidth: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.surfaceRaised, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  countText: { color: COLORS.mint, fontSize: 12, fontWeight: "800" },
  permissionRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border },
  permissionBullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.warning, marginTop: 5 },
  permissionName: { color: COLORS.soft, fontSize: 11, lineHeight: 17, flex: 1, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" },
  noPermissions: { color: COLORS.muted, fontSize: 13, lineHeight: 19, paddingTop: 8 },
  disclaimer: { color: COLORS.muted, fontSize: 11, lineHeight: 16, paddingHorizontal: 2 },
  footer: { alignItems: "center", marginTop: 30, gap: 12 },
  footerRule: { width: 42, height: 2, borderRadius: 2, backgroundColor: COLORS.border },
  footerText: { color: COLORS.muted, fontSize: 8, fontWeight: "700", letterSpacing: 1.5 },
  aboutLink: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 38, paddingHorizontal: 10 },
  aboutLinkText: { color: COLORS.soft, fontSize: 9, fontWeight: "800", letterSpacing: 1.2 },
});
