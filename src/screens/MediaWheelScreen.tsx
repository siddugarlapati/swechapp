import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Image,
} from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import BottomNav from '../components/BottomNav';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WHEEL_SIZE = Math.min(SCREEN_WIDTH - 80, 340);
const CENTER = WHEEL_SIZE / 2;

const mediaTypes = [
  { type: 'image', title: 'Images', description: 'Upload photos, illustrations, or graphics', color: '#10b981', icon: '🖼️' },
  { type: 'text', title: 'Text Input', description: 'Type your content directly', color: '#64748b', icon: '📝' },
  { type: 'audio', title: 'Audio Recording', description: 'Record or upload audio content', color: '#f59e0b', icon: '🎤' },
  { type: 'video', title: 'Video Content', description: 'Record or upload video files', color: '#ef4444', icon: '🎬' },
  { type: 'document', title: 'Document Upload', description: 'Upload PDF, DOCX, or text files', color: '#06b6d4', icon: '📄' },
];

export default function MediaWheelScreen({ navigation }: any) {
  const [hoveredType, setHoveredType] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>('image');

  const activeType = hoveredType || selectedType || 'image';
  const activeMedia = mediaTypes.find(m => m.type === activeType) || mediaTypes[0];

  const handleMediaSelect = (type: string) => {
    setSelectedType(type);
    navigation.navigate('Upload', { mediaType: type });
  };

  const createWheelSegment = (index: number, total: number, color: string, isActive: boolean) => {
    const segmentAngle = 360 / total;
    const startAngle = index * segmentAngle - 90;
    const endAngle = startAngle + segmentAngle;
    const innerRadius = CENTER * 0.48;
    const outerRadius = isActive ? CENTER * 0.99 : CENTER * 0.96;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = CENTER + outerRadius * Math.cos(startRad);
    const y1 = CENTER + outerRadius * Math.sin(startRad);
    const x2 = CENTER + outerRadius * Math.cos(endRad);
    const y2 = CENTER + outerRadius * Math.sin(endRad);
    const x3 = CENTER + innerRadius * Math.cos(endRad);
    const y3 = CENTER + innerRadius * Math.sin(endRad);
    const x4 = CENTER + innerRadius * Math.cos(startRad);
    const y4 = CENTER + innerRadius * Math.sin(startRad);

    const largeArc = segmentAngle > 180 ? 1 : 0;

    return `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`;
  };

  const getIconPosition = (index: number, total: number) => {
    const segmentAngle = 360 / total;
    const midAngle = index * segmentAngle + segmentAngle / 2 - 90;
    const radius = CENTER * 0.72;
    const x = CENTER + radius * Math.cos((midAngle * Math.PI) / 180);
    const y = CENTER + radius * Math.sin((midAngle * Math.PI) / 180);
    return { x, y };
  };

  return (
    <LinearGradient colors={['#f8fafc', '#ffffff', '#f1f5f9']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header Icon */}
          <View style={styles.headerIconContainer}>
            <View style={styles.headerIcon}>
              <Image source={require('../../assets/icon.png')} style={styles.headerLogo} />
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>What would you like to upload?</Text>
          <Text style={styles.subtitle}>
            Click on any colored section below to get started
          </Text>

          {/* Step Badge */}
          <View style={styles.stepBadge}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text style={styles.stepText}>Choose your media type</Text>
          </View>

          {/* Wheel Container */}
          <View style={styles.wheelContainer}>
            {/* Outer glow */}
            <View style={styles.outerGlow} />

            {/* SVG Wheel */}
            <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} style={styles.svg}>
              <Defs>
                {mediaTypes.map((media, index) => (
                  <SvgLinearGradient key={`grad-${media.type}`} id={`gradient-${media.type}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor={media.color} stopOpacity="1" />
                    <Stop offset="100%" stopColor={media.color} stopOpacity="0.8" />
                  </SvgLinearGradient>
                ))}
              </Defs>

              {/* Outer decorative circles */}
              <Circle cx={CENTER} cy={CENTER} r={CENTER - 6} fill="white" stroke="#e2e8f0" strokeWidth="4" />
              <Circle cx={CENTER} cy={CENTER} r={CENTER - 2} fill="none" stroke="#f1f5f9" strokeWidth="2" />

              {/* Wheel segments */}
              {mediaTypes.map((media, index) => {
                const isActive = activeType === media.type;
                return (
                  <Path
                    key={media.type}
                    d={createWheelSegment(index, mediaTypes.length, media.color, isActive)}
                    fill={`url(#gradient-${media.type})`}
                    opacity={isActive ? 1 : 0.95}
                    onPress={() => handleMediaSelect(media.type)}
                  />
                );
              })}

              {/* Center circle */}
              <Circle cx={CENTER} cy={CENTER} r={CENTER * 0.42} fill="white" stroke={activeMedia.color} strokeWidth="6" />
            </Svg>

            {/* Icons on segments */}
            {mediaTypes.map((media, index) => {
              const pos = getIconPosition(index, mediaTypes.length);
              const isActive = activeType === media.type;
              return (
                <Pressable
                  key={`icon-${media.type}`}
                  style={({ pressed }) => [
                    styles.iconContainer,
                    { left: pos.x - 20, top: pos.y - 20 },
                    pressed && { opacity: 0.8 }
                  ]}
                  onPress={() => handleMediaSelect(media.type)}
                  onPressIn={() => setHoveredType(media.type)}
                  onPressOut={() => setHoveredType(null)}
                >
                  <View style={[styles.iconCircle, isActive && styles.iconCircleActive]}>
                    <Text style={[styles.iconText, isActive && styles.iconTextActive]}>{media.icon}</Text>
                  </View>
                  <Text style={[styles.iconLabel, isActive && styles.iconLabelActive]}>{media.title.split(' ')[0]}</Text>
                </Pressable>
              );
            })}

            {/* Center info */}
            <View style={styles.centerInfo}>
              <View style={[styles.centerIconCircle, { backgroundColor: `${activeMedia.color}20`, shadowColor: activeMedia.color }]}>
                <Text style={styles.centerIcon}>{activeMedia.icon}</Text>
              </View>
              <Text style={[styles.centerTitle, { color: activeMedia.color }]}>{activeMedia.title}</Text>
              <Text style={styles.centerDescription}>{activeMedia.description.split(' ').slice(0, 4).join(' ')}...</Text>
            </View>

            {/* Decorative dots */}
            <View style={[styles.dot, styles.dot1]} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
            <View style={[styles.dot, styles.dot4]} />
            <View style={[styles.dot, styles.dot5]} />
          </View>

          {/* Instruction */}
          <View style={styles.instructionContainer}>
            <View style={styles.instructionBadge}>
              <View style={styles.pulseDot} />
              <Text style={styles.instructionText}>Tap any section to upload</Text>
            </View>
          </View>

          {/* Feature Cards */}
          <View style={styles.featuresContainer}>
            <View style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: '#d1fae5' }]}>
                <Text style={styles.featureIconText}>🔒</Text>
              </View>
              <Text style={styles.featureTitle}>Secure Storage</Text>
              <Text style={styles.featureDescription}>Your data is encrypted</Text>
            </View>

            <View style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: '#fef3c7' }]}>
                <Text style={styles.featureIconText}>📍</Text>
              </View>
              <Text style={styles.featureTitle}>Auto Location</Text>
              <Text style={styles.featureDescription}>GPS tagged automatically</Text>
            </View>

            <View style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: '#dbeafe' }]}>
                <Text style={styles.featureIconText}>✓</Text>
              </View>
              <Text style={styles.featureTitle}>Verified</Text>
              <Text style={styles.featureDescription}>Quality checked content</Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        <BottomNav navigation={navigation} activeTab="Home" />
      </SafeAreaView>
    </LinearGradient>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center', paddingVertical: 40, paddingBottom: 120 },
  headerIconContainer: { marginBottom: 24 },
  headerIcon: { width: 80, height: 80, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 8 },
  headerLogo: { width: 64, height: 64, borderRadius: 12 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1e293b', textAlign: 'center', marginBottom: 12, paddingHorizontal: 20 },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 24, paddingHorizontal: 40, lineHeight: 24 },
  
  // Step Badge
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#047857',
  },
  wheelContainer: { width: WHEEL_SIZE, height: WHEEL_SIZE, position: 'relative', marginBottom: 48 },
  outerGlow: { position: 'absolute', inset: -30, borderRadius: WHEEL_SIZE / 2, backgroundColor: 'rgba(16, 185, 129, 0.1)', opacity: 0.4 },
  svg: { position: 'absolute', top: 0, left: 0 },
  iconContainer: { position: 'absolute', width: 40, height: 60, alignItems: 'center', justifyContent: 'center' },
  iconCircle: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  iconCircleActive: { backgroundColor: 'rgba(255, 255, 255, 0.4)', transform: [{ scale: 1.15 }] },
  iconText: { fontSize: 20 },
  iconTextActive: { fontSize: 24 },
  iconLabel: { fontSize: 11, fontWeight: '600', color: '#fff', textAlign: 'center' },
  iconLabelActive: { fontSize: 12, fontWeight: '700' },
  centerInfo: { position: 'absolute', top: '50%', left: '50%', transform: [{ translateX: -CENTER * 0.35 }, { translateY: -CENTER * 0.35 }], width: CENTER * 0.7, height: CENTER * 0.7, alignItems: 'center', justifyContent: 'center' },
  centerIconCircle: { width: 64, height: 64, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  centerIcon: { fontSize: 32 },
  centerTitle: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 },
  centerDescription: { fontSize: 10, color: '#64748b', textAlign: 'center', paddingHorizontal: 8, lineHeight: 14 },
  dot: { position: 'absolute', width: 16, height: 16, borderRadius: 8, opacity: 0.7 },
  dot1: { top: '25%', right: -20, backgroundColor: '#10b981' },
  dot2: { top: '50%', right: -32, width: 12, height: 12, backgroundColor: '#64748b' },
  dot3: { bottom: '25%', left: -20, width: 12, height: 12, backgroundColor: '#f59e0b' },
  dot4: { top: '33%', left: -28, width: 10, height: 10, backgroundColor: '#06b6d4' },
  dot5: { top: -16, left: '33%', width: 10, height: 10, backgroundColor: '#ef4444' },
  instructionContainer: { alignItems: 'center', marginTop: 16 },
  instructionBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 },
  pulseDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#10b981', marginRight: 12 },
  instructionText: { fontSize: 14, color: '#64748b', fontWeight: '500' },

  // Feature Cards
  featuresContainer: {
    width: '100%',
    paddingHorizontal: 20,
    gap: 16,
    marginTop: 24,
  },
  featureCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIconText: {
    fontSize: 28,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
});
