import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import BottomNav from '../components/BottomNav';

const annotationTools = [
  { id: 'proofreading', title: 'Proofreading', description: 'Review and correct OCR text from documents', icon: '📝', color: '#10b981', available: true },
  { id: 'transcription', title: 'Transcription', description: 'Convert audio and video content to text', icon: '🎤', color: '#f59e0b', available: false },
  { id: 'text-extraction', title: 'Text Extraction', description: 'Extract text from images and documents', icon: '📄', color: '#ec4899', available: false },
  { id: 'audio-proofreading', title: 'Audio Proofreading', description: 'Review and correct audio transcriptions', icon: '🎵', color: '#10b981', available: false },
];

export default function AnnotationsScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Annotations Dashboard</Text>
            <Text style={styles.headerSubtitle}>Select an annotation tool to get started</Text>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIcon}><Text style={styles.heroIconText}>📝</Text></View>
          <Text style={styles.heroTitle}>Annotation Tools</Text>
          <Text style={styles.heroSubtitle}>Access all annotation and proofreading tools from this central hub. Choose the tool that best fits your current task.</Text>
        </View>

        {/* Tools Grid */}
        <View style={styles.toolsGrid}>
          {annotationTools.map((tool) => (
            <View key={tool.id} style={styles.toolCard}>
              <View style={[styles.toolIconCircle, { backgroundColor: `${tool.color}20` }]}>
                <Text style={styles.toolIcon}>{tool.icon}</Text>
              </View>
              <Text style={styles.toolTitle}>{tool.title}</Text>
              {!tool.available && <View style={styles.comingSoonBadge}><Text style={styles.comingSoonText}>Coming Soon</Text></View>}
              <Text style={styles.toolDescription}>{tool.description}</Text>
              <TouchableOpacity 
                style={[styles.toolButton, !tool.available && styles.toolButtonDisabled]} 
                disabled={!tool.available}
                onPress={() => tool.available && navigation.navigate('Proofreading')}
              >
                <Text style={[styles.toolButtonText, !tool.available && styles.toolButtonTextDisabled]}>
                  {tool.available ? 'Access Tool →' : 'Coming Soon'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomNav navigation={navigation} activeTab="Annotate" />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { paddingBottom: 100 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  backButton: { padding: 8, marginRight: 12 },
  backIcon: { fontSize: 24, color: '#374151' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  headerSubtitle: { fontSize: 14, color: '#64748b' },
  heroSection: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 20, backgroundColor: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)', borderBottomWidth: 1, borderBottomColor: '#d1fae5' },
  heroIcon: { width: 64, height: 64, borderRadius: 16, backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  heroIconText: { fontSize: 32 },
  heroTitle: { fontSize: 28, fontWeight: 'bold', color: '#1e293b', marginBottom: 8 },
  heroSubtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', lineHeight: 24, maxWidth: 400 },
  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, justifyContent: 'space-between' },
  toolCard: { width: '48%', backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  toolIconCircle: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  toolIcon: { fontSize: 28 },
  toolTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 4, textAlign: 'center' },
  comingSoonBadge: { backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginBottom: 8 },
  comingSoonText: { fontSize: 10, color: '#d97706', fontWeight: '600' },
  toolDescription: { fontSize: 12, color: '#64748b', textAlign: 'center', marginBottom: 12, lineHeight: 18 },
  toolButton: { backgroundColor: '#10b981', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, width: '100%', alignItems: 'center' },
  toolButtonDisabled: { backgroundColor: '#e2e8f0' },
  toolButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  toolButtonTextDisabled: { color: '#9ca3af' },
});
