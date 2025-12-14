import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { ApiService, TokenService } from '../services/api';
import BottomNav from '../components/BottomNav';

export default function ProfileScreen({ navigation }: any) {
  const [userData, setUserData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [followers, setFollowers] = useState<any>(null);
  const [following, setFollowing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showEmail, setShowEmail] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showDashboard, setShowDashboard] = useState(true);
  const [selectedMediaType, setSelectedMediaType] = useState<string | null>(null);
  const [userRecords, setUserRecords] = useState<any[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    const userId = userData?.id || userData?.user_id;
    if (selectedMediaType && userId) {
      console.log('[ProfileScreen] Loading records for:', selectedMediaType, 'userId:', userId);
      loadUserRecords(selectedMediaType, userId);
    } else {
      console.log('[ProfileScreen] Not loading records - selectedMediaType:', selectedMediaType, 'userId:', userId);
    }
  }, [selectedMediaType, userData?.id, userData?.user_id]);

  const loadUserRecords = async (mediaType: string, userId: string) => {
    setLoadingRecords(true);
    setUserRecords([]); // Clear previous records
    try {
      console.log('[ProfileScreen] Fetching records for type:', mediaType, 'userId:', userId);
      const records = await ApiService.getUserRecords(userId, mediaType);
      console.log('[ProfileScreen] Records received:', records?.length || 0, 'records');
      setUserRecords(records || []);
    } catch (error) {
      console.error('[ProfileScreen] Error loading records:', error);
      setUserRecords([]);
    }
    setLoadingRecords(false);
  };

  const loadUserData = async () => {
    setLoading(true);
    try {
      const phone = await TokenService.getPhoneNumber();

      // Try to get fresh profile data
      try {
        console.log('[ProfileScreen] Fetching fresh profile...');
        const freshProfile = await ApiService.getMe();
        console.log('[ProfileScreen] Fresh profile:', freshProfile);

        const newData = { ...freshProfile, phone };
        setUserData(newData);
        await TokenService.saveUserData(newData);

        // Fetch stats using ID from fresh profile
        const userId = freshProfile.id || freshProfile.user_id;
        if (userId) {
          console.log('[ProfileScreen] Fetching stats for:', userId);
          try {
            const statsData = await ApiService.getUserStats(userId);
          
            console.log('[ProfileScreen] Stats loaded:', statsData);
            
            
            setStats(statsData);
          } catch (statsError) {
            console.error('[ProfileScreen] Failed to load stats:', statsError);
            // Set default stats on error
            setStats({
               total_contributions: 0,
          contributions_by_media_type:{
            text :0,
            audio :0,
            image :0,
            video:0,
            document :0
          },
            });

          }

          // Fetch followers data
          try {
            const followerData = await ApiService.getUserFollowers(userId);
            console.log('[ProfileScreen] Followers loaded:', followerData);
            setFollowers(followerData);
          } catch (followerError) {
            console.error('[ProfileScreen] Failed to load followers:', followerError);
            // Set default followers on error
            setFollowers({
               followers_count: 0,
               followers: {
                phone: null,
                username: null
               }
            });
          }

          // Fetch following data
          try {
            const followingData = await ApiService.getUserFollowing(userId);
            console.log('[ProfileScreen] Following loaded:', followingData);
            setFollowing(followingData);
          } catch (followingError) {
            console.error('[ProfileScreen] Failed to load following:', followingError);
            // Set default following on error
            setFollowing({
               following_count: 0,
               following: {
                phone: null,
                username: null
               }
            });
          }

        } else {
          console.log('[ProfileScreen] No ID in fresh profile');
          // Set default stats if no user ID
          setStats({
            total_uploads: 0,
            followers: 0,
            following_count: 0,
            streak_days: 0,
            total_duration: '0m',
          });
        }

      } catch (err: any) {
        console.log('[ProfileScreen] Failed to fetch fresh profile:', err);
        // Fallback to storage
        const data = await TokenService.getUserData();
        setUserData({ ...data, phone });

        if (err.message && (err.message.includes('401') || err.message.includes('Unauthorized'))) {
          Alert.alert('Session Expired', 'Please login again.', [
            {
              text: 'OK', onPress: async () => {
                await TokenService.clearAll();
                navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
              }
            }
          ]);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
    setLoading(false);
  }; 

  // ... (rest of the component)

  // ... (rest of the component)

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const maskEmail = (email: string) => {
    if (!email) return 'Not provided';
    const [name, domain] = email.split('@');
    return `${name.slice(0, 2)}${'*'.repeat(Math.max(0, name.length - 2))}@${domain}`;
  };

  const maskPhone = (phone: string) => {
    if (!phone) return 'Not provided';
    return `${phone.slice(0, 2)}${'*'.repeat(Math.max(0, phone.length - 4))}${phone.slice(-2)}`;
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
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#059669" /></View>
        <BottomNav navigation={navigation} activeTab="Profile" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Actions Bar */}
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.navigate('MediaWheel')} style={({ pressed }) => [styles.circleButton, pressed && { opacity: 0.8 }]}>
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
          <View style={styles.topBarRight} />
        </View>

        {/* Main Profile Card */}
        <View style={styles.card}>
          <View style={styles.profileHeader}>
            {/* Avatar */}
            <LinearGradient
              colors={['#34d399', '#10b981', '#059669']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{getInitials(userData?.name || userData?.username)}</Text>
              <View style={styles.statusDot} />
            </LinearGradient>

            {/* Info */}
            <View style={styles.profileInfo}>
              <Text style={styles.name}>{userData?.name || 'User Name'}</Text>
              <Text style={styles.handle}>@{userData?.username || 'username'}</Text>

              {/* Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{stats?.total_contributions || 0}</Text>
                  <Text style={styles.statLabel}>posts</Text>
                </View>
                <Pressable 
                  style={({ pressed }) => [styles.statBoxFollowers, pressed && { opacity: 0.8 }]}
                  onPress={() => setShowFollowersModal(true)}
                >
                  <Text style={styles.statValueEmerald}>{followers?.followers_count || 0}</Text>
                  <Text style={styles.statLabelEmerald}>followers</Text>
                </Pressable>
                <Pressable 
                  style={({ pressed }) => [styles.statBoxFollowing, pressed && { opacity: 0.8 }]}
                  onPress={() => setShowFollowingModal(true)}
                >
                  <Text style={styles.statValueBlue}>{following?.following_count || 0}</Text>
                  <Text style={styles.statLabelBlue}>following</Text>
                </Pressable>
              </View>

              {/* Status/Location */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </View>

              {/* Personal Info Toggle */}
              <Pressable
                style={({ pressed }) => [styles.toggleButton, pressed && { opacity: 0.8 }]}
                onPress={() => setShowPersonalInfo(!showPersonalInfo)}
              >
                <Text style={styles.toggleButtonText}>
                  {showPersonalInfo ? 'Hide Personal Info' : 'View Personal Info'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Personal Info Section - Conditional */}
        {showPersonalInfo && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>👤</Text>
              <Text style={styles.sectionTitle}>Personal Information</Text>
            </View>

            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <Text style={styles.infoItemIcon}>✉️</Text>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>EMAIL</Text>
                  <Text style={styles.infoValue}>
                    {showEmail ? (userData?.email || 'N/A') : maskEmail(userData?.email)}
                  </Text>
                </View>
                <Pressable onPress={() => setShowEmail(!showEmail)} style={({ pressed }) => [styles.revealButton, pressed && { opacity: 0.6 }]}>
                  <Text style={{ fontSize: 16 }}>{showEmail ? '👁️' : '🔒'}</Text>
                </Pressable>
              </View>

              <View style={styles.infoItem}>
                <Text style={styles.infoItemIcon}>📱</Text>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>PHONE</Text>
                  <Text style={styles.infoValue}>
                    {showPhone ? (userData?.phone || 'N/A') : maskPhone(userData?.phone)}
                  </Text>
                </View>
                <Pressable onPress={() => setShowPhone(!showPhone)} style={({ pressed }) => [styles.revealButton, pressed && { opacity: 0.6 }]}>
                  <Text style={{ fontSize: 16 }}>{showPhone ? '👁️' : '🔒'}</Text>
                </Pressable>
              </View>

              <View style={[styles.infoItem, { borderBottomWidth: 0 }]}>
                <Text style={styles.infoItemIcon}>🎂</Text>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>DOB</Text>
                  <Text style={styles.infoValue}>{userData?.date_of_birth ? formatDate(userData.date_of_birth) : 'N/A'}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Contributions Section */}
        <View style={styles.card}>
          <View style={styles.contribHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.sectionIcon}>📊</Text>
              <Text style={styles.sectionTitle}>My Contributions</Text>
            </View>

            <View style={styles.toggleGroup}>
              <Pressable
                style={({ pressed }) => [styles.toggleOption, showDashboard && styles.toggleOptionActive, pressed && { opacity: 0.8 }]}
                onPress={() => setShowDashboard(true)}
              >
                <Text style={[styles.toggleOptionText, showDashboard && styles.toggleOptionTextActive]}>Dashboard</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.toggleOption, !showDashboard && styles.toggleOptionActive, pressed && { opacity: 0.8 }]}
                onPress={() => setShowDashboard(false)}
              >
                <Text style={[styles.toggleOptionText, !showDashboard && styles.toggleOptionTextActive]}>All Files</Text>
              </Pressable>
            </View>
          </View>

          {showDashboard ? (
            <View>
              {/* Total Contributions */}
              <View style={styles.totalContributions}>
                <Text style={styles.totalContributionsValue}>{stats?.total_contributions || 0}</Text>
                <Text style={styles.totalContributionsLabel}>Total Contributions</Text>
              </View>

              {/* Contributions by Media Type */}
              <Text style={styles.breakdownTitle}>By Media Type</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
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
            </View>
          ) : (
            <View>
              {/* Media Type Filter Pills */}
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
                            {record.status && (
                              <View style={[
                                styles.statusBadgeSmall,
                                record.status === 'approved' && styles.statusApproved,
                                record.status === 'rejected' && styles.statusRejected,
                                record.status === 'pending' && styles.statusPending
                              ]}>
                                <Text style={styles.statusBadgeText}>
                                  {record.status}
                                </Text>
                              </View>
                            )}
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
          )}
        </View>

        {/* Account Details */}
        <View style={styles.card}>
          <View style={{ marginBottom: 16 }}>
            <Text style={[styles.sectionTitle, { fontSize: 16 }]}>Account Details</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            <View style={{ width: '45%' }}>
              <Text style={styles.infoLabel}>MEMBER SINCE</Text>
              <Text style={[styles.infoValue, { fontSize: 13 }]}>{userData?.created_at ? formatDate(userData.created_at) : 'N/A'}</Text>
            </View>
            <View style={{ width: '45%' }}>
              <Text style={styles.infoLabel}>LAST UPDATED</Text>
              <Text style={[styles.infoValue, { fontSize: 13 }]}>{userData?.updated_at ? formatDate(userData.updated_at) : 'N/A'}</Text>
            </View>
            <View style={{ width: '45%' }}>
              <Text style={styles.infoLabel}>CONSENT STATUS</Text>
              <Text style={[styles.infoValue, { fontSize: 13, color: userData?.has_given_consent ? '#059669' : '#dc2626' }]}>
                {userData?.has_given_consent ? '✓ Given' : '✗ Not Given'}
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Followers Modal */}
      {showFollowersModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Followers ({followers?.followers_count || 0})</Text>
              <Pressable onPress={() => setShowFollowersModal(false)} style={styles.modalCloseButton}>
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.modalList}>
              {followers?.followers && followers.followers.length > 0 ? (
                followers.followers.map((follower: any, index: number) => (
                  <Pressable 
                    key={index} 
                    style={({ pressed }) => [styles.userListItem, pressed && { backgroundColor: '#f8fafc' }]}
                    onPress={() => {
                      setShowFollowersModal(false);
                      navigation.navigate('OtherUserProfile', { 
                        userId: follower.user_id || follower.id, 
                        username: follower.username 
                      });
                    }}
                  >
                    <View style={styles.userListAvatar}>
                      <Text style={styles.userListAvatarText}>
                        {follower.username?.charAt(0).toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View style={styles.userListInfo}>
                      <Text style={styles.userListName}>{follower.username || 'Unknown User'}</Text>
                      {follower.phone && <Text style={styles.userListPhone}>{follower.phone}</Text>}
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>No followers yet</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Following Modal */}
      {showFollowingModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Following ({following?.following_count || 0})</Text>
              <Pressable onPress={() => setShowFollowingModal(false)} style={styles.modalCloseButton}>
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.modalList}>
              {following?.following && following.following.length > 0 ? (
                following.following.map((user: any, index: number) => (
                  <Pressable 
                    key={index} 
                    style={({ pressed }) => [styles.userListItem, pressed && { backgroundColor: '#f8fafc' }]}
                    onPress={() => {
                      setShowFollowingModal(false);
                      navigation.navigate('OtherUserProfile', { 
                        userId: user.user_id || user.id, 
                        username: user.username 
                      });
                    }}
                  >
                    <View style={styles.userListAvatar}>
                      <Text style={styles.userListAvatarText}>
                        {user.username?.charAt(0).toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View style={styles.userListInfo}>
                      <Text style={styles.userListName}>{user.username || 'Unknown User'}</Text>
                      {user.phone && <Text style={styles.userListPhone}>{user.phone}</Text>}
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>Not following anyone yet</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      )}

      <BottomNav navigation={navigation} activeTab="Profile" />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', // slate-50 equivalent
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  topBarRight: {
    flexDirection: 'row',
    gap: 8,
  },
  backIcon: { fontSize: 20, color: '#334155' },
  actionIcon: { fontSize: 18 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0', // slate-200
  },
  profileHeader: {
    marginBottom: 4,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#ecfdf5', // emerald-50
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10b981', // emerald-500
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a', // slate-900
    marginBottom: 2,
  },
  handle: {
    fontSize: 14,
    color: '#64748b', // slate-500
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  statBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f8fafc', // slate-50
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statBoxFollowers: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#ecfdf5', // emerald-50
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#a7f3d0', // emerald-200
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statBoxFollowing: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#eff6ff', // blue-50
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe', // blue-200
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: { fontWeight: 'bold', color: '#0f172a', fontSize: 14 },
  statValueEmerald: { fontWeight: 'bold', color: '#047857', fontSize: 14 },
  statValueBlue: { fontWeight: 'bold', color: '#1d4ed8', fontSize: 14 },
  statLabel: { color: '#64748b', fontSize: 12 },
  statLabelEmerald: { color: '#059669', fontSize: 12 },
  statLabelBlue: { color: '#2563eb', fontSize: 12 },

  statusBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  statusText: { color: '#047857', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },

  toggleButton: {
    backgroundColor: '#059669', // emerald-600
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    width: '100%',
  },
  toggleButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionIcon: { fontSize: 18 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  infoList: { gap: 0 },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoItemIcon: { fontSize: 18, width: 32, textAlign: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: 2 },
  infoValue: { fontSize: 14, color: '#334155', fontWeight: '500' },
  revealButton: { padding: 8 },

  contribHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  toggleGroup: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    padding: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  toggleOption: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  toggleOptionActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  toggleOptionText: { fontSize: 11, fontWeight: '600', color: '#64748b' },
  toggleOptionTextActive: { color: '#059669' },

  totalContributions: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 16,
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#10b981',
  },
  totalContributionsValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 4,
  },
  totalContributionsLabel: {
    fontSize: 14,
    color: '#047857',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dashboardStat: {
    width: '30%',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dashIcon: { fontSize: 24, marginBottom: 6 },
  dashValue: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  dashLabel: { fontSize: 11, color: '#64748b', fontWeight: '500' },

  emptyState: { padding: 24, alignItems: 'center' },
  emptyStateText: { color: '#94a3b8', marginTop: 4, textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Media Filters
  mediaFilter: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  mediaFilterActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#10b981',
  },
  mediaFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  mediaFilterTextActive: {
    color: '#059669',
  },

  // Records List
  recordsList: {
    gap: 12,
  },
  recordItem: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  recordIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  recordContent: {
    flex: 1,
    gap: 4,
  },
  recordTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  recordDescription: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
  },
  recordMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  recordMetaText: {
    fontSize: 10,
    color: '#94a3b8',
  },
  statusBadgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  statusApproved: {
    backgroundColor: '#d1fae5',
  },
  statusRejected: {
    backgroundColor: '#fee2e2',
  },
  statusPending: {
    backgroundColor: '#fef3c7',
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#64748b',
  },

  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '85%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 18,
    color: '#64748b',
    fontWeight: 'bold',
  },
  modalList: {
    padding: 16,
  },
  userListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  userListAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userListAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  userListInfo: {
    flex: 1,
  },
  userListName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 2,
  },
  userListPhone: {
    fontSize: 13,
    color: '#64748b',
  },
  chevron: {
    fontSize: 24,
    color: '#cbd5e1',
    fontWeight: 'bold',
  },
})
