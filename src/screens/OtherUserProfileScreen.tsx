import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService } from '../services/api';
import BottomNav from '../components/BottomNav';

export default function OtherUserProfileScreen({ navigation, route }: any) {
  const { userId, username } = route.params;
  const [userData, setUserData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMediaType, setSelectedMediaType] = useState<string | null>(null);
  const [userRecords, setUserRecords] = useState<any[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  useEffect(() => {
    loadUserData();
  }, [userId]);

  useEffect(() => {
    if (selectedMediaType && userId) {
      loadUserRecords(selectedMediaType, userId);
    }
  }, [selectedMediaType, userId]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      // Fetch user stats
      const statsData = await ApiService.getUserStats(userId);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
    setLoading(false);
  };

  const loadUserRecords = async (mediaType: string, uid: string) => {
    setLoadingRecords(true);
    setUserRecords([]);
    try {
      const records = await ApiService.getUserRecords(uid, mediaType);
      setUserRecords(records || []);
    } catch (error) {
      console.error('Error loading records:', error);
      setUserRecords([]);
    }
    setLoadingRecords(false);
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Never';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Invalid date';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#059669" />
        </View>
        <BottomNav navigation={navigation} activeTab="Profile" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Actions Bar */}
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.circleButton, pressed && { opacity: 0.8 }]}>
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
          <Text style={styles.topBarTitle}>User Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Main Profile Card */}
        <View style={styles.card}>
          <View style={styles.profileHeader}>
            {/* Avatar */}
            <LinearGradient
              colors={['#34d399', '#10b981', '#059669']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{getInitials(username)}</Text>
            </LinearGradient>

            {/* Info */}
            <View style={styles.profileInfo}>
              <Text style={styles.name}>{username || 'User'}</Text>
              <Text style={styles.handle}>@{username || 'username'}</Text>

              {/* Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats?.total_contributions || 0}</Text>
                  <Text style={styles.statLabel}>posts</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Contributions Section */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📊</Text>
            <Text style={styles.sectionTitle}>Contributions</Text>
          </View>

          {/* Total Contributions */}
          <View style={styles.totalContributions}>
            <Text style={styles.totalContributionsValue}>{stats?.total_contributions || 0}</Text>
            <Text style={styles.totalContributionsLabel}>Total Contributions</Text>
          </View>

          {/* Contributions by Media Type */}
          <Text style={styles.breakdownTitle}>By Media Type</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <View style={styles.dashboardStat}>
              <Text style={styles.dashIcon}>📝</Text>
              <Text style={styles.dashValue}>{stats?.contributions_by_media_type?.text || 0}</Text>
              <Text style={styles.dashLabel}>Text</Text>
            </View>
            <View style={styles.dashboardStat}>
              <Text style={styles.dashIcon}>🎵</Text>
              <Text style={styles.dashValue}>{stats?.contributions_by_media_type?.audio || 0}</Text>
              <Text style={styles.dashLabel}>Audio</Text>
            </View>
            <View style={styles.dashboardStat}>
              <Text style={styles.dashIcon}>🖼️</Text>
              <Text style={styles.dashValue}>{stats?.contributions_by_media_type?.image || 0}</Text>
              <Text style={styles.dashLabel}>Image</Text>
            </View>
            <View style={styles.dashboardStat}>
              <Text style={styles.dashIcon}>🎬</Text>
              <Text style={styles.dashValue}>{stats?.contributions_by_media_type?.video || 0}</Text>
              <Text style={styles.dashLabel}>Video</Text>
            </View>
            <View style={styles.dashboardStat}>
              <Text style={styles.dashIcon}>📄</Text>
              <Text style={styles.dashValue}>{stats?.contributions_by_media_type?.document || 0}</Text>
              <Text style={styles.dashLabel}>Document</Text>
            </View>
          </View>

          {/* Media Type Filter Pills */}
          <Text style={styles.breakdownTitle}>View Files</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 16 }}>
            {(['text', 'document', 'image', 'audio', 'video'] as const).map((type) => (
              <Pressable
                key={type}
                onPress={() => setSelectedMediaType(selectedMediaType === type ? null : type)}
                style={({ pressed }) => [
                  styles.mediaFilter,
                  selectedMediaType === type && styles.mediaFilterActive,
                  pressed && { opacity: 0.8 }
                ]}
              >
                <Text style={[
                  styles.mediaFilterText,
                  selectedMediaType === type && styles.mediaFilterTextActive
                ]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Content Area */}
          {selectedMediaType ? (
            loadingRecords ? (
              <View style={styles.emptyState}>
                <ActivityIndicator size="small" color="#059669" />
                <Text style={styles.emptyStateText}>Loading {selectedMediaType} files...</Text>
              </View>
            ) : userRecords.length > 0 ? (
              <View style={styles.recordsList}>
                {userRecords.map((record, index) => (
                  <View key={record.id || index} style={styles.recordItem}>
                    <View style={styles.recordIcon}>
                      <Text style={{ fontSize: 24 }}>
                        {record.media_type === 'text' ? '📝' :
                          record.media_type === 'image' ? '🖼️' :
                            record.media_type === 'audio' ? '🎵' :
                              record.media_type === 'video' ? '🎬' : '📄'}
                      </Text>
                    </View>
                    <View style={styles.recordContent}>
                      <Text style={styles.recordTitle} numberOfLines={1}>
                        {record.title || 'Untitled'}
                      </Text>
                      <Text style={styles.recordDescription} numberOfLines={2}>
                        {record.description || 'No description'}
                      </Text>
                      <View style={styles.recordMeta}>
                        <Text style={styles.recordMetaText}>
                          {record.language || 'Unknown'} • {formatDate(record.created_at)}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={{ fontSize: 32, opacity: 0.5, marginBottom: 8 }}>
                  {selectedMediaType === 'text' ? '📝' :
                    selectedMediaType === 'image' ? '🖼️' :
                      selectedMediaType === 'audio' ? '🎵' :
                        selectedMediaType === 'video' ? '🎬' : '📄'}
                </Text>
                <Text style={styles.emptyStateText}>No {selectedMediaType} files found.</Text>
              </View>
            )
          ) : (
            <View style={styles.emptyState}>
              <Text style={{ fontSize: 40, opacity: 0.5, marginBottom: 8 }}>🗂️</Text>
              <Text style={styles.emptyStateText}>Select a media type to view files</Text>
            </View>
          )}
        </View>
      </ScrollView>
      <BottomNav navigation={navigation} activeTab="Profile" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, marginTop: 8 },
  circleButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  backIcon: { fontSize: 20, color: '#334155' },
  topBarTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 1, borderColor: '#e2e8f0' },
  profileHeader: { marginBottom: 4 },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#ecfdf5', marginBottom: 16, alignSelf: 'flex-start' },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  profileInfo: { flex: 1 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#0f172a', marginBottom: 2 },
  handle: { fontSize: 14, color: '#64748b', marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  statBox: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#f8fafc', borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', gap: 4 },
  statValue: { fontWeight: 'bold', color: '#0f172a', fontSize: 14 },
  statLabel: { color: '#64748b', fontSize: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  sectionIcon: { fontSize: 18 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  totalContributions: { alignItems: 'center', paddingVertical: 20, marginBottom: 16, backgroundColor: '#ecfdf5', borderRadius: 12, borderWidth: 2, borderColor: '#10b981' },
  totalContributionsValue: { fontSize: 48, fontWeight: 'bold', color: '#059669', marginBottom: 4 },
  totalContributionsLabel: { fontSize: 14, color: '#047857', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  breakdownTitle: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  dashboardStat: { width: '30%', backgroundColor: '#f8fafc', padding: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  dashIcon: { fontSize: 24, marginBottom: 6 },
  dashValue: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  dashLabel: { fontSize: 11, color: '#64748b', fontWeight: '500' },
  mediaFilter: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0' },
  mediaFilterActive: { backgroundColor: '#ecfdf5', borderColor: '#10b981' },
  mediaFilterText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  mediaFilterTextActive: { color: '#059669' },
  emptyState: { padding: 24, alignItems: 'center' },
  emptyStateText: { color: '#94a3b8', marginTop: 4, textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  recordsList: { gap: 12 },
  recordItem: { flexDirection: 'row', backgroundColor: '#f8fafc', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', gap: 12 },
  recordIcon: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  recordContent: { flex: 1, gap: 4 },
  recordTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  recordDescription: { fontSize: 12, color: '#64748b', lineHeight: 16 },
  recordMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  recordMetaText: { fontSize: 10, color: '#94a3b8' },
});
