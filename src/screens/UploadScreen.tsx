import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { ApiService } from '../services/api';
import BottomNav from '../components/BottomNav';

const categories = [
  { id: 'fables', title: 'Fables' },
  { id: 'events', title: 'Events' },
  { id: 'music', title: 'Music' },
  { id: 'places', title: 'Places' },
  { id: 'food', title: 'Food' },
  { id: 'people', title: 'People' },
  { id: 'literature', title: 'Literature' },
  { id: 'architecture', title: 'Architecture' },
  { id: 'skills', title: 'Skills' },
  { id: 'culture', title: 'Culture' },
  { id: 'flora_fauna', title: 'Flora & Fauna' },
  { id: 'education', title: 'Education' },
  { id: 'folk_tales', title: 'Folk Tales' },
  { id: 'folk_songs', title: 'Folk Songs' },
  { id: 'traditional_skills', title: 'Traditional Skills' },
  { id: 'local_history', title: 'Local History' },
  { id: 'food_agriculture', title: 'Food & Agriculture' },
  { id: 'old_newspapers', title: 'Old Newspapers' },
];

const languages = ['telugu', 'hindi', 'english', 'tamil', 'kannada', 'malayalam', 'bengali', 'marathi', 'gujarati', 'punjabi'];

export default function UploadScreen({ navigation, route }: any) {
  const mediaType = route?.params?.mediaType || 'image';
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('telugu');
  const [releaseRights, setReleaseRights] = useState('public_domain');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState('');
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);


  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Location permission denied');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      setLocationError('');
    } catch (error) {
      setLocationError('Location access failed. Location information is unavailable.');
    }
  };

  const pickFile = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: mediaType === 'video' ? 'videos' : 'images',
        allowsEditing: true,
        quality: 1,
      });
      if (!result.canceled && result.assets[0]) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  const startCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Error', 'Camera permission denied');
        return;
      }
      
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: mediaType === 'video' ? 'videos' : 'images',
        allowsEditing: true,
        quality: 1,
      });
      if (!result.canceled && result.assets[0]) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture');
    }
  };

  const handleUpload = async () => {
    if (!category) { Alert.alert('Error', 'Please select a category'); return; }
    if (!title || title.length < 8) { Alert.alert('Error', 'Title must be at least 8 characters'); return; }
    if (!description || description.length < 32) { Alert.alert('Error', 'Description must be at least 32 characters'); return; }
    if (!location) { Alert.alert('Error', 'Location is required'); return; }
    if (!selectedFile && mediaType !== 'text') { Alert.alert('Error', 'Please select a file'); return; }

    setUploading(true);
    try {
      await ApiService.uploadFile(selectedFile, {
        title, description, category, mediaType, language, releaseRights,
        latitude: location.lat, longitude: location.lng,
      }, (progress) => setUploadProgress(progress));
      Alert.alert('Success', 'Upload successful!');
      navigation.navigate('PeerReview');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Upload failed');
    }
    setUploading(false);
  };

  const getMediaTitle = () => {
    switch (mediaType) {
      case 'image': return 'Photo Capture';
      case 'video': return 'Video Content';
      case 'audio': return 'Audio Recording';
      case 'text': return 'Text Input';
      case 'document': return 'Document Upload';
      default: return 'Upload Content';
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.7 }]}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{getMediaTitle()}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {/* Upload Header */}
          <View style={styles.uploadHeader}>
            <View style={styles.uploadIcon}><Text style={styles.uploadIconText}>📤</Text></View>
            <View>
              <Text style={styles.uploadTitle}>Upload Content</Text>
              <Text style={styles.uploadSubtitle}>Choose how you'd like to contribute</Text>
            </View>
          </View>

          {/* Category Dropdown */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category *</Text>
            <View style={styles.pickerWrapper}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {categories.map((cat) => (
                  <Pressable
                    key={cat.id}
                    style={({ pressed }) => [
                      styles.categoryChip,
                      category === cat.id && styles.categoryChipActive,
                      pressed && { opacity: 0.8 }
                    ]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <Text style={[styles.categoryChipText, category === cat.id && styles.categoryChipTextActive]}>{cat.title}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title *</Text>
            <TextInput style={styles.input} placeholder="Enter a title for your content" value={title} onChangeText={setTitle} />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput style={[styles.input, styles.textArea]} placeholder="Provide a detailed description (minimum 32 characters)" value={description} onChangeText={setDescription} multiline numberOfLines={4} />
          </View>

          {/* Location */}
          <View style={styles.locationBox}>
            <View style={styles.locationHeader}>
              <Text style={styles.locationIcon}>📍</Text>
              <Text style={styles.locationTitle}>Location</Text>
            </View>
            {locationError ? (
              <Text style={styles.locationError}>⚠️ {locationError}</Text>
            ) : location ? (
              <Text style={styles.locationSuccess}>✓ Location captured: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</Text>
            ) : (
              <ActivityIndicator size="small" color="#10b981" />
            )}
            <View style={styles.locationButtons}>
              <Pressable style={({ pressed }) => [styles.locationButton, pressed && { opacity: 0.8 }]} onPress={requestLocation}>
                <Text style={styles.locationButtonText}>📍 Use Current Location</Text>
              </Pressable>
              <Pressable style={({ pressed }) => [styles.locationButtonAlt, pressed && { opacity: 0.8 }]}>
                <Text style={styles.locationButtonAltText}>✏️ Pick from Map</Text>
              </Pressable>
            </View>
          </View>

          {/* File Upload */}
          {mediaType !== 'text' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{getMediaTitle()} *</Text>
              <Pressable style={({ pressed }) => [styles.cameraButton, pressed && { opacity: 0.8 }]} onPress={startCamera}>
                <Text style={styles.cameraButtonText}>📷 Start Camera</Text>
              </Pressable>
              <Text style={styles.orText}>OR</Text>
              <Pressable style={({ pressed }) => [styles.uploadFileButton, pressed && { opacity: 0.8 }]} onPress={pickFile}>
                <Text style={styles.uploadFileIcon}>⬆️</Text>
                <Text style={styles.uploadFileText}>Upload {mediaType === 'image' ? 'Image' : mediaType === 'video' ? 'Video' : 'File'} (Single file)</Text>
              </Pressable>
              {selectedFile && <Text style={styles.selectedFileText}>✓ File selected: {selectedFile.fileName || 'capture'}</Text>}
            </View>
          )}

          {/* Language */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Language</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {languages.map((lang) => (
                <Pressable
                  key={lang}
                  style={({ pressed }) => [
                    styles.categoryChip,
                    language === lang && styles.categoryChipActive,
                    pressed && { opacity: 0.8 }
                  ]}
                  onPress={() => setLanguage(lang)}
                >
                  <Text style={[styles.categoryChipText, language === lang && styles.categoryChipTextActive]}>{lang}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Upload Progress */}
          {uploading && (
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>Uploading... {Math.round(uploadProgress)}%</Text>
              <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${uploadProgress}%` }]} /></View>
            </View>
          )}

          {/* Upload Button */}
          <Pressable
            style={({ pressed }) => [styles.submitButton, uploading && styles.submitButtonDisabled, pressed && { opacity: 0.8 }]}
            onPress={handleUpload}
            disabled={uploading}
          >
            {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Upload Content</Text>}
          </Pressable>
        </View>
      </ScrollView>
      <BottomNav navigation={navigation} activeTab="Home" />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  backButton: { padding: 8 },
  backIcon: { fontSize: 24, color: '#374151' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  uploadHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  uploadIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#d1fae5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  uploadIconText: { fontSize: 24 },
  uploadTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  uploadSubtitle: { fontSize: 14, color: '#64748b' },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: '#1e293b', backgroundColor: '#f9fafb' },
  textArea: { height: 120, textAlignVertical: 'top' },
  pickerWrapper: { marginBottom: 8 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f1f5f9', marginRight: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  categoryChipActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  categoryChipText: { fontSize: 14, color: '#64748b' },
  categoryChipTextActive: { color: '#fff', fontWeight: '600' },
  locationBox: { backgroundColor: '#f8fafc', borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#e2e8f0' },
  locationHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locationIcon: { fontSize: 18, marginRight: 8 },
  locationTitle: { fontSize: 14, fontWeight: '600', color: '#374151' },
  locationError: { fontSize: 14, color: '#ef4444', marginBottom: 12 },
  locationSuccess: { fontSize: 14, color: '#10b981', marginBottom: 12 },
  locationButtons: { flexDirection: 'row', gap: 12 },
  locationButton: { flex: 1, backgroundColor: '#fff', paddingVertical: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  locationButtonText: { fontSize: 14, color: '#374151' },
  locationButtonAlt: { flex: 1, backgroundColor: '#10b981', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  locationButtonAltText: { fontSize: 14, color: '#fff', fontWeight: '600' },
  cameraButton: { backgroundColor: '#3b82f6', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  cameraButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  orText: { textAlign: 'center', color: '#64748b', marginVertical: 8 },
  uploadFileButton: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#e2e8f0', borderRadius: 12, paddingVertical: 24, alignItems: 'center' },
  uploadFileIcon: { fontSize: 24, marginBottom: 8 },
  uploadFileText: { fontSize: 14, color: '#64748b' },
  selectedFileText: { fontSize: 14, color: '#10b981', marginTop: 8, textAlign: 'center' },
  progressContainer: { marginBottom: 20 },
  progressText: { fontSize: 14, color: '#374151', marginBottom: 8 },
  progressBar: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#10b981' },
  submitButton: { backgroundColor: '#10b981', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { fontSize: 18, color: '#fff', fontWeight: '700' },
});
