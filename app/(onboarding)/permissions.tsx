import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View, Platform, Linking, AppState, Pressable } from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Camera } from "expo-camera";
import Ionicons from "@expo/vector-icons/Ionicons";
import { isAndroidNotificationAccessEnabled } from "@/src/capture/access";

export default function PermissionsPage() {
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [captureEnabled, setCaptureEnabled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (Platform.OS === "android") {
      void isAndroidNotificationAccessEnabled().then(setCaptureEnabled);
      const subscription = AppState.addEventListener("change", (nextState) => {
        if (nextState === "active") {
          void isAndroidNotificationAccessEnabled().then(setCaptureEnabled);
        }
      });
      return () => subscription.remove();
    }
  }, []);

  const toggleCamera = async (value: boolean) => {
    if (!value) { setCameraEnabled(false); return; }
    try { 
      const result = await Camera.requestCameraPermissionsAsync(); 
      setCameraEnabled(result.status === "granted"); 
    } catch { 
      setCameraEnabled(false); 
      Alert.alert("Error", "Could not request camera permissions."); 
    }
  };

  const setupCapture = () => {
    if (Platform.OS === "android") {
      Linking.sendIntent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS").catch(() => Linking.openSettings());
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>A few permissions needed</Text>
          <Text style={styles.headerDescription}>OmniFinance works fully offline. Permissions stay on your device.</Text>
        </View>
        <View style={styles.middleView}>
          <View style={styles.permissionCard}>
            <View style={styles.leftSection}>
              <View style={styles.iconCircle}>
                <Ionicons name="camera" size={24} color="#0B1D3A" />
              </View>
              <View style={styles.textWrapper}>
                <Text style={styles.permissionTitle}>Camera Access</Text>
                <Text style={styles.permissionDescription}>To scan receipts and extract amounts automatically.</Text>
              </View>
            </View>
            <Switch value={cameraEnabled} onValueChange={toggleCamera} />
          </View>
          
          <View style={styles.permissionCard}>
            <View style={styles.leftSection}>
              <View style={styles.iconCircleCapture}>
                <Ionicons name="notifications" size={24} color="#0B1D3A" />
              </View>
              <View style={styles.textWrapper}>
                <Text style={styles.permissionTitle}>Automatic capture</Text>
                <Text style={styles.permissionDescription}>Payment notifications are never read through SMS. Configure supported {Platform.OS === 'android' ? 'Android notification access' : 'iOS Shortcuts'} later from Activity.</Text>
                {Platform.OS === "android" && (
                  <Pressable style={styles.setupButton} onPress={setupCapture}>
                    <Text style={styles.setupButtonText}>{captureEnabled ? "Access Granted" : "Set up notification capture"}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>

          <Text style={styles.infoText}>You can change these anytime in Settings.</Text>
          
          <View style={styles.footer}>
            <TouchableOpacity style={styles.button} onPress={() => router.push("/gemini")}>
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "white" },
  screen: { flex: 1 },
  header: { marginTop: 24, paddingHorizontal: 20 },
  headerTitle: { fontWeight: "bold", fontSize: 24 },
  headerDescription: { marginTop: 8, fontSize: 15, color: "#666", lineHeight: 22 },
  middleView: { paddingHorizontal: 20, flex: 1 },
  permissionCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 18, borderRadius: 18, backgroundColor: "#F8F8F8", marginTop: 18 },
  leftSection: { flexDirection: "row", alignItems: "center", flex: 1 },
  iconCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#FFD54F", justifyContent: "center", alignItems: "center", marginRight: 14 },
  iconCircleCapture: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#D1E2FF", justifyContent: "center", alignItems: "center", marginRight: 14 },
  permissionTitle: { fontWeight: "700", fontSize: 16 },
  permissionDescription: { marginTop: 3, color: "#666", fontSize: 13, lineHeight: 18 },
  textWrapper: { flexShrink: 1, paddingRight: 8 },
  setupButton: { marginTop: 8, backgroundColor: "#0B1D3A", paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, alignSelf: "flex-start" },
  setupButtonText: { color: "white", fontSize: 12, fontWeight: "bold" },
  infoText: { marginTop: 30, textAlign: "center", color: "#888", fontSize: 12 },
  footer: { flex: 1, justifyContent: "flex-end", paddingBottom: 24 },
  button: { backgroundColor: "#0A1628", paddingVertical: 16, paddingHorizontal: 20, borderRadius: 14, alignItems: "center", justifyContent: "center", minHeight: 52, width: "100%" },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 }
});
