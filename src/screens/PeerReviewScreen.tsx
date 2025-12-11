import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { ApiService, TokenService } from '../services/api';
import BottomNav from '../components/BottomNav';

interface Record {
  record_id: string;
  user_id: string;
  username: string;
  title: string;
  description: string;
  media_type: string;
  release_rights: string;
  language: string;
  dataUrl: string;
}

export default function PeerReviewScreen({ navigation }: any) {
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getRecordsForReview(10);
      setRecords(data || []);
    } catch (error) {
      console.error('Error loading records:', error);
    }
    setLoading(false);
  };

  const handleApprove = async (recordId: string) => {
    try {
      await ApiService.approveRecord(recordId);
      Alert.alert('Success', 'Record approved!');
      setRecords(records.filter(r => r.record_id !== recordId));
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to approve');
    }
  };

  const handleReject = async (recordId: string) => {
    try {
      await ApiService.rejectRecord(recordId);
      Alert.alert('Success', 'Record rejected!');
      setRecords(records.filter(r => r.record_id !== recordId));
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to reject');
    }
  };


  const handleLogout = async () => {
    await TokenService.clearAll();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const filteredRecords = records.filter(r => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase().replace('@', '');
    return r.title?.toLowerCase().includes(query) || r.description?.toLowerCase().includes(query) || r.username?.toLowerCase().includes(query) || r.language?.toLowerCase().includes(query);
  });

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'video': return '🎬';
      case 'audio': return '🎵';
      case 'image': return '🖼️';
      default: return '📄';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('MediaWheel')} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Peer Review</Text>
          <Text style={styles.headerSubtitle}>Review community contributions</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>→ Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title, description, username, or language..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#10b981" /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {filteredRecords.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>No records to review</Text>
              <TouchableOpacity style={styles.refreshButton} onPress={loadRecords}>
                <Text style={styles.refreshButtonText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredRecords.map((record) => (
              <View key={record.record_id} style={styles.recordCard}>
                {/* User Info */}
                <View style={styles.userRow}>
                  <View style={styles.userAvatar}><Text style={styles.userAvatarText}>👤</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.username}>{record.username || `user_${record.user_id}`}</Text>
                    <Text style={styles.mediaType}>{getMediaIcon(record.media_type)} {record.media_type}</Text>
                  </View>
                </View>

                {/* Media Preview */}
                <View style={styles.mediaContainer}>
                  {record.media_type === 'video' && record.dataUrl && (
                    <Video source={{ uri: record.dataUrl }} style={styles.video} useNativeControls resizeMode={ResizeMode.CONTAIN} />
                  )}
                  {record.media_type === 'audio' && (
                    <View style={styles.audioPlaceholder}>
                      <Text style={styles.audioIcon}>🎵</Text>
                      <Text style={styles.audioText}>Audio File</Text>
                    </View>
                  )}
                  {record.media_type === 'image' && record.dataUrl && (
                    <Image source={{ uri: record.dataUrl }} style={styles.image} resizeMode="cover" />
                  )}
                </View>

                {/* Record Info */}
                <View style={styles.recordInfo}>
                  <Text style={styles.recordTitle}>{record.title || 'Untitled'}</Text>
                  <Text style={styles.recordDescription}>{record.description || 'No description'}</Text>
                </View>

                {/* Info Grid */}
                <View style={styles.infoGrid}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Language</Text>
                    <Text style={styles.infoValue}>{record.language || 'NA'}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Release Rights</Text>
                    <Text style={styles.infoValue}>{record.release_rights || 'NA'}</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.approveButton} onPress={() => handleApprove(record.record_id)}>
                    <Text style={styles.approveButtonText}>✓ Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.rejectButton} onPress={() => handleReject(record.record_id)}>
                    <Text style={styles.rejectButtonText}>✗ Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
      <BottomNav navigation={navigation} activeTab="Review" />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  backButton: { padding: 8, marginRight: 12 },
  backIcon: { fontSize: 24, color: '#374151' },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  headerSubtitle: { fontSize: 14, color: '#64748b' },
  logoutButton: { paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8 },
  logoutText: { fontSize: 14, color: '#374151' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  searchIcon: { fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, height: 48, fontSize: 16, color: '#1e293b' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, color: '#64748b', marginBottom: 16 },
  refreshButton: { backgroundColor: '#10b981', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  refreshButtonText: { color: '#fff', fontWeight: '600' },
  recordCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  userRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#dbeafe', justifyContent: 'center', alignItems: 'center' },
  userAvatarText: { fontSize: 24 },
  username: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  mediaType: { fontSize: 13, color: '#64748b', marginTop: 2 },
  mediaContainer: { backgroundColor: '#1e293b', borderRadius: 12, overflow: 'hidden', marginBottom: 16, minHeight: 220 },
  video: { width: '100%', height: 220 },
  image: { width: '100%', height: 220 },
  audioPlaceholder: { height: 220, justifyContent: 'center', alignItems: 'center', backgroundColor: '#8b5cf6' },
  audioIcon: { fontSize: 72, color: '#fff', marginBottom: 8 },
  audioText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  recordInfo: { marginBottom: 16 },
  recordTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 6 },
  recordDescription: { fontSize: 14, color: '#64748b', lineHeight: 20 },
  infoGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  infoItem: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  infoLabel: { fontSize: 11, fontWeight: '600', color: '#64748b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 14, color: '#1e293b', fontWeight: '500' },
  actionRow: { flexDirection: 'row', gap: 12 },
  approveButton: { flex: 1, backgroundColor: '#10b981', paddingVertical: 14, borderRadius: 10, alignItems: 'center', shadowColor: '#10b981', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  approveButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  rejectButton: { flex: 1, backgroundColor: '#fee2e2', paddingVertical: 14, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#fecaca' },
  rejectButtonText: { color: '#ef4444', fontWeight: '700', fontSize: 15 },
});
