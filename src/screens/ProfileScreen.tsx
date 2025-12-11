import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { ApiService, TokenService } from '../services/api';
import BottomNav from '../components/BottomNav';

export default function ProfileScreen({ navigation }: any) {
  const [userData, setUserData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showEmail, setShowEmail] = useState(false);
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const data = await TokenService.getUserData();
      const phone = await TokenService.getPhoneNumber();
      setUserData({ ...data, phone });
      
      // Fetch user stats
      const userId = data?.id || data?.user_id;
      if (userId) {
        try {
          const statsData = await ApiService.getUserStats(userId);
          setStats(statsData);
        } catch (err) {
          console.log('Could not load stats:', err);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
    setLoading(false);
  };

  const maskEmail = (email: string) => {
    if (!email) return 'Not provided';
    const [name, domain] = email.split('@');
    return `${name.slice(0, 2)}${'*'.repeat(name.length - 2)}@${domain}`;
  };

  const maskPhone = (phone: string) => {
    if (!phone) return 'Not provided';
    return `${phone.slice(0, 2)}${'*'.repeat(phone.length - 4)}${phone.slice(-2)}`;
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#10b981" /></View>
        <BottomNav navigation={navigation} activeTab="Profile" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.navigate('MediaWheel')} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{getInitials(userData?.name || userData?.username)}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.userName}>{userData?.name || 'User'}</Text>
            <Text style={styles.userHandle}>@{userData?.username || 'user'}</Text>
            <Text style={styles.activeStatus}>Active</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton} onPress={loadUserData}><Text>🔄</Text></TouchableOpacity>
          </View>
        </View>

        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerText}>👁️ Tap the eye icon to reveal sensitive information</Text>
        </View>

        {/* Profile Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>PROFILE INFORMATION</Text></View>
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>EMAIL</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoValue}>{showEmail ? (userData?.email || 'Not provided') : maskEmail(userData?.email)}</Text>
                <TouchableOpacity onPress={() => setShowEmail(!showEmail)}><Text>👁️</Text></TouchableOpacity>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>PHONE</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoValue}>{showPhone ? (userData?.phone || 'Not provided') : maskPhone(userData?.phone)}</Text>
                <TouchableOpacity onPress={() => setShowPhone(!showPhone)}><Text>👁️</Text></TouchableOpacity>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>GENDER</Text>
              <Text style={styles.infoValue}>{userData?.gender || 'Not specified'}</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>DATE OF BIRTH</Text>
              <Text style={styles.infoValue}>{userData?.date_of_birth || 'Not specified'}</Text>
            </View>
          </View>
        </View>

        {/* Followers & Following */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>FOLLOWERS & FOLLOWING</Text></View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats?.followers_count || 1}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats?.following_count || 2}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
        </View>

        {/* My Contributions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>MY CONTRIBUTIONS</Text></View>
          
          {/* Dashboard / View All Files Toggle */}
          <View style={styles.toggleRow}>
            <TouchableOpacity style={[styles.toggleButton, styles.toggleButtonActive]}>
              <Text style={styles.toggleButtonTextActive}>Dashboard</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toggleButton}>
              <Text style={styles.toggleButtonText}>View All Files</Text>
            </TouchableOpacity>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsCards}>
            <View style={[styles.statCard, { backgroundColor: '#d1fae5' }]}>
              <Text style={styles.statCardIcon}>📤</Text>
              <Text style={styles.statCardLabel}>Total Uploads</Text>
              <Text style={styles.statCardValue}>{stats?.total_uploads || 2} files</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#e9d5ff' }]}>
              <Text style={styles.statCardIcon}>🏆</Text>
              <Text style={styles.statCardLabel}>Total Hours Contributed</Text>
              <Text style={styles.statCardValue}>{stats?.total_duration || '00:00:48'}</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#fef3c7' }]}>
              <Text style={styles.statCardIcon}>⚡</Text>
              <Text style={styles.statCardLabel}>Contribution Streak</Text>
              <Text style={styles.statCardValue}>{stats?.streak_days || 0} days</Text>
            </View>
          </View>

          {/* Top Languages */}
          <View style={styles.languagesSection}>
            <Text style={styles.languagesTitle}>Top Languages Contributed To</Text>
            <View style={styles.languageItem}>
              <Text style={styles.languageIcon}>🌐</Text>
              <View>
                <Text style={styles.languageName}>Telugu</Text>
                <Text style={styles.languageCount}>2 files</Text>
              </View>
            </View>
          </View>

          {/* Contributions Over Time */}
          <View style={styles.timeSection}>
            <Text style={styles.timeTitle}>Contributions Over Time</Text>
            <View style={styles.timeItem}>
              <Text style={styles.timeIcon}>📅</Text>
              <View>
                <Text style={styles.timePeriod}>Nov 2025</Text>
                <Text style={styles.timeCount}>2 uploads</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Account Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Account Information</Text></View>
          <View style={styles.accountInfo}>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>Member Since</Text>
              <Text style={styles.accountValue}>{formatDate(userData?.created_at)}</Text>
            </View>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>Last Updated</Text>
              <Text style={styles.accountValue}>{formatDate(userData?.updated_at)}</Text>
            </View>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>Last Login</Text>
              <Text style={styles.accountValue}>{formatDate(userData?.last_login_at || new Date().toISOString())}</Text>
            </View>
            <View style={styles.accountRow}>
              <Text style={styles.accountLabel}>Consent Given</Text>
              <Text style={[styles.accountValue, { color: '#10b981' }]}>Yes</Text>
            </View>
          </View>
        </View>

        {/* Export Buttons */}
        <View style={styles.exportSection}>
          <TouchableOpacity style={styles.exportButtonJSON}>
            <Text style={styles.exportButtonText}>⬇️ Export JSON</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportButtonCSV}>
            <Text style={styles.exportButtonText}>⬇️ Export CSV</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <BottomNav navigation={navigation} activeTab="Profile" />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 100 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  backButton: { padding: 8 },
  backIcon: { fontSize: 24, color: '#374151' },
  avatarCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  avatarText: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerInfo: { flex: 1 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  userHandle: { fontSize: 14, color: '#64748b' },
  activeStatus: { fontSize: 12, color: '#10b981', fontWeight: '600', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconButton: { padding: 8 },
  infoBanner: { backgroundColor: '#dbeafe', padding: 12, marginHorizontal: 16, marginTop: 16, borderRadius: 8 },
  infoBannerText: { fontSize: 14, color: '#1e40af', textAlign: 'center' },
  section: { margin: 16, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  sectionHeader: { backgroundColor: '#f1f5f9', padding: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#374151', textAlign: 'center', letterSpacing: 1 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  infoCard: { width: '50%', padding: 16, borderBottomWidth: 1, borderRightWidth: 1, borderColor: '#e2e8f0' },
  infoLabel: { fontSize: 11, fontWeight: '600', color: '#64748b', marginBottom: 4, letterSpacing: 0.5 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoValue: { fontSize: 14, color: '#1e293b', flex: 1 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', padding: 24 },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: '#3b82f6' },
  statLabel: { fontSize: 14, color: '#64748b', marginTop: 4 },
  toggleRow: { flexDirection: 'row', justifyContent: 'center', padding: 16, gap: 0 },
  toggleButton: { flex: 1, paddingVertical: 12, backgroundColor: '#e5e7eb', alignItems: 'center' },
  toggleButtonActive: { backgroundColor: '#3b82f6' },
  toggleButtonText: { color: '#374151', fontWeight: '600' },
  toggleButtonTextActive: { color: '#fff', fontWeight: '600' },
  statsCards: { padding: 16, gap: 12 },
  statCard: { padding: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  statCardIcon: { fontSize: 32 },
  statCardLabel: { fontSize: 12, color: '#64748b', flex: 1 },
  statCardValue: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  languagesSection: { padding: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  languagesTitle: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 12 },
  languageItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: '#f8fafc', borderRadius: 8 },
  languageIcon: { fontSize: 24 },
  languageName: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  languageCount: { fontSize: 12, color: '#64748b' },
  timeSection: { padding: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  timeTitle: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 12 },
  timeItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: '#f8fafc', borderRadius: 8 },
  timeIcon: { fontSize: 24 },
  timePeriod: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  timeCount: { fontSize: 12, color: '#64748b' },
  accountInfo: { padding: 16 },
  accountRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  accountLabel: { fontSize: 14, color: '#64748b' },
  accountValue: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  exportSection: { flexDirection: 'row', padding: 16, gap: 12 },
  exportButtonJSON: { flex: 1, backgroundColor: '#3b82f6', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  exportButtonCSV: { flex: 1, backgroundColor: '#10b981', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  exportButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
