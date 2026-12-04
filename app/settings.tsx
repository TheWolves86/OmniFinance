import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { resetFinancialData, resetEverything } from '@/src/services/resetService';

export default function SettingsScreen() {
  const router = useRouter();
  const [isResetting, setIsResetting] = useState(false);

  const handleAction = (title: string, message: string) => {
    Alert.alert(title, message);
  };

  const handleResetFinancialData = () => {
    if (isResetting) return;
    Alert.alert(
      'Reset Financial Data',
      'This will permanently delete your financial data (accounts, transactions, goals, budgets, loans, bills, insurance) while keeping your OmniFinance setup and AI configuration.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsResetting(true);
              await resetFinancialData();
              Alert.alert('Success', 'Your financial data has been successfully reset.');
            } catch (error) {
              Alert.alert('Error', 'An error occurred while resetting financial data: ' + (error instanceof Error ? error.message : String(error)));
            } finally {
              setIsResetting(false);
            }
          }
        }
      ]
    );
  };

  const handleResetEverything = () => {
    if (isResetting) return;
    Alert.alert(
      'Reset Everything',
      'This will permanently erase ALL OmniFinance data and return the app to its initial setup. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Erase Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsResetting(true);
              await resetEverything();
              router.replace('/(onboarding)/welcome');
            } catch (error) {
              Alert.alert('Error', 'An error occurred while resetting the app: ' + (error instanceof Error ? error.message : String(error)));
              setIsResetting(false);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} disabled={isResetting}>
          <Ionicons name="arrow-back" size={24} color="#0B1D3A" />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerSpacer}>
          {isResetting && <ActivityIndicator size="small" color="#0B1D3A" />}
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>General</Text>
        <Pressable style={styles.row} onPress={() => handleAction('Profile', 'Profile settings coming soon.')} disabled={isResetting}>
          <Ionicons name="person-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Profile</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={() => handleAction('Appearance', 'Appearance settings coming soon.')} disabled={isResetting}>
          <Ionicons name="color-palette-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Appearance</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Preferences</Text>
        <Pressable style={styles.row} onPress={() => router.push('/ai-settings')} disabled={isResetting}>
          <Ionicons name="sparkles-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>AI Settings</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={() => router.push('/notification-settings')} disabled={isResetting}>
          <Ionicons name="notifications-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Notifications</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={() => router.push('/(quick_name)/capture')} disabled={isResetting}>
          <Ionicons name="scan-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Automatic Capture</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Data & Privacy</Text>
        <Pressable style={styles.row} onPress={() => handleAction('Privacy', 'Privacy settings coming soon.')} disabled={isResetting}>
          <Ionicons name="lock-closed-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Privacy</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={() => handleAction('Export Data', 'Exporting CSV/JSON is not fully implemented yet.')} disabled={isResetting}>
          <Ionicons name="download-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Export Data (CSV/JSON)</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={() => handleAction('Backup', 'Database backup coming soon.')} disabled={isResetting}>
          <Ionicons name="cloud-upload-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Backup</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={() => handleAction('Restore', 'Database restore coming soon.')} disabled={isResetting}>
          <Ionicons name="cloud-download-outline" size={20} color="#0B1D3A" />
          <Text style={styles.rowText}>Restore</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <Pressable style={[styles.row, isResetting && styles.rowDisabled]} onPress={handleResetFinancialData} disabled={isResetting}>
          <Ionicons name="trash-outline" size={20} color="#B42318" />
          <Text style={[styles.rowText, styles.dangerText]}>Reset Financial Data</Text>
        </Pressable>
        <Pressable style={[styles.row, isResetting && styles.rowDisabled]} onPress={handleResetEverything} disabled={isResetting}>
          <Ionicons name="warning-outline" size={20} color="#B42318" />
          <Text style={[styles.rowText, styles.dangerText]}>Reset Everything</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#0B1D3A' },
  headerSpacer: { width: 24 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionTitle: { marginTop: 24, marginBottom: 8, fontSize: 13, fontWeight: '700', color: '#8A93A6', textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#F0F1F4' },
  rowText: { marginLeft: 12, fontSize: 16, fontWeight: '600', color: '#0B1D3A' },
  dangerText: { color: '#B42318' },
  rowDisabled: { opacity: 0.5 },
});
