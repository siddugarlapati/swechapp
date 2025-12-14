import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';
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

const VideoPreview = ({ url }: { url: string }) => {
  const player = useVideoPlayer(url, player => {
    player.loop = false;
  });
  return <VideoView style={styles.video} player={player} allowsFullscreen allowsPictureInPicture contentFit="contain" />;
};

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
      <LinearGradient colors={['#9333ea', '#3b82f6', '#4f46e5']} style={styles.header}>
        <Pressable onPress={() => navigation.navigate('MediaWheel')} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Peer Review</Text>
          <Text style={styles.headerSubtitle}>Review community contributions</Text>
        </View>
        <Pressable onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title, description, or user..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#4f46e5" /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {filteredRecords.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>No records to review</Text>
              <Pressable onPress={loadRecords}>
                <LinearGradient colors={['#059669', '#047857']} style={styles.refreshButton}>
                  <Text style={styles.refreshButtonText}>Refresh List</Text>
                </LinearGradient>
              </Pressable>
            </View>
          ) : (
            filteredRecords.map((record) => (
              <View key={record.record_id} style={styles.recordCard}>
                {/* User Info */}
                <Pressable 
                  style={({ pressed }) => [styles.userRow, pressed && { opacity: 0.8 }]}
                  onPress={() => navigation.navigate('OtherUserProfile', { 
                    userId: record.user_id, 
                    username: record.username || `user_${record.user_id}` 
                  })}
                >
                  <LinearGradient colors={['#e0e7ff', '#c7d2fe']} style={styles.userAvatar}>
                    <Text style={styles.userAvatarText}>👤</Text>
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.username}>{record.username || `user_${record.user_id}`}</Text>
                    <Text style={styles.mediaType}>{getMediaIcon(record.media_type)} {record.media_type}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>

                {/* Media Preview */}
                <View style={styles.mediaContainer}>
                  {record.media_type === 'video' && record.dataUrl && (
                    <VideoPreview url={record.dataUrl} />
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
                  <Pressable style={({ pressed }) => [styles.actionBtnWrapper, pressed && { opacity: 0.8 }]} onPress={() => handleApprove(record.record_id)}>
                    <LinearGradient colors={['#059669', '#047857']} style={styles.approveButton}>
                      <Text style={styles.approveButtonText}>✓ Approve</Text>
                    </LinearGradient>
                  </Pressable>

                  <Pressable style={({ pressed }) => [styles.actionBtnWrapper, pressed && { opacity: 0.8 }]} onPress={() => handleReject(record.record_id)}>
                    <LinearGradient colors={['#dc2626', '#b91c1c']} style={styles.rejectButton}>
                      <Text style={styles.rejectButtonText}>✗ Reject</Text>
                    </LinearGradient>
                  </Pressable>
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
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: 16, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  backButton: { padding: 8, marginRight: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12 },
  backIcon: { fontSize: 20, color: '#fff' },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 13, color: '#e0e7ff', marginTop: 2 },
  logoutButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  logoutText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', margin: 16, marginTop: -24, backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  searchIcon: { fontSize: 18, marginRight: 8, opacity: 0.5 },
  searchInput: { flex: 1, height: 48, fontSize: 16, color: '#1e293b' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { fontSize: 48, marginBottom: 16, opacity: 0.5 },
  emptyText: { fontSize: 18, color: '#64748b', marginBottom: 24 },
  refreshButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  refreshButtonText: { color: '#fff', fontWeight: 'bold' },
  recordCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  userRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  userAvatar: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  userAvatarText: { fontSize: 24 },
  username: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  mediaType: { fontSize: 13, color: '#64748b', marginTop: 2 },
  mediaContainer: { backgroundColor: '#f1f5f9', borderRadius: 16, overflow: 'hidden', marginBottom: 16, minHeight: 220, borderWidth: 1, borderColor: '#e2e8f0' },
  video: { width: '100%', height: 220 },
  image: { width: '100%', height: 220 },
  audioPlaceholder: { height: 220, justifyContent: 'center', alignItems: 'center', backgroundColor: '#8b5cf6' },
  audioIcon: { fontSize: 64, color: '#fff', marginBottom: 8, opacity: 0.9 },
  audioText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  recordInfo: { marginBottom: 16 },
  recordTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 6 },
  recordDescription: { fontSize: 14, color: '#64748b', lineHeight: 22 },
  infoGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  infoItem: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  infoLabel: { fontSize: 10, fontWeight: '700', color: '#94a3b8', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 13, color: '#334155', fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionBtnWrapper: { flex: 1 },
  approveButton: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3 },
  approveButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  rejectButton: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', shadowColor: '#dc2626', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3 },
  rejectButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  chevron: { fontSize: 24, color: '#cbd5e1', fontWeight: 'bold', marginLeft: 8 },
});
