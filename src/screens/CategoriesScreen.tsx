import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';

interface Category {
  id: string;
  name: string;
  emoji: string;
  title: string;
  description: string;
}

const categories: Category[] = [
  { id: 'fables', name: 'fables', emoji: '📚', title: 'Fables', description: 'Traditional stories with moral lessons' },
  { id: 'events', name: 'events', emoji: '🎉', title: 'Events', description: 'Happenings and celebrations' },
  { id: 'music', name: 'music', emoji: '🎵', title: 'Music', description: 'Musical content and songs' },
  { id: 'places', name: 'places', emoji: '🏛️', title: 'Places', description: 'Locations and landmarks' },
  { id: 'food', name: 'food', emoji: '🍽️', title: 'Food', description: 'Culinary content and recipes' },
  { id: 'people', name: 'people', emoji: '👥', title: 'People', description: 'Individuals and personalities' },
  { id: 'literature', name: 'literature', emoji: '📖', title: 'Literature', description: 'Books and literary works' },
  { id: 'architecture', name: 'architecture', emoji: '🏗️', title: 'Architecture', description: 'Buildings and structures' },
  { id: 'skills', name: 'skills', emoji: '⚡', title: 'Skills', description: 'Abilities and talents' },
  { id: 'images', name: 'images', emoji: '🖼️', title: 'Images', description: 'Visual content and pictures' },
  { id: 'culture', name: 'culture', emoji: '🎭', title: 'Culture', description: 'Cultural traditions and customs' },
  { id: 'flora_fauna', name: 'flora_&_fauna', emoji: '🌿', title: 'Flora & Fauna', description: 'Plants and animals' },
  { id: 'education', name: 'education', emoji: '🎓', title: 'Education', description: 'Learning materials' },
  { id: 'vegetation', name: 'vegetation', emoji: '🌱', title: 'Vegetation', description: 'Plant life and gardening' },
  { id: 'folk_tales', name: 'folk tales', emoji: '📓', title: 'Folk Tales', description: 'Stories passed orally' },
  { id: 'folk_songs', name: 'folk_songs', emoji: '🎶', title: 'Folk Songs', description: 'Traditional music' },
  { id: 'traditional_skills', name: 'traditional_skills', emoji: '🛠️', title: 'Traditional Skills', description: 'Local artisanal practices' },
  { id: 'local_cultural_history', name: 'local_cultural_history', emoji: '🏛️', title: 'Local Cultural History', description: 'Cultural events and rituals' },
  { id: 'local_history', name: 'local_history', emoji: '📜', title: 'Local History', description: 'Historical events and figures' },
  { id: 'food_agriculture', name: 'food_agriculture', emoji: '🌾', title: 'Food & Agriculture', description: 'Traditional recipes and farming' },
  { id: 'old_newspapers', name: 'old_newspapers', emoji: '📰', title: 'Old Newspapers', description: 'Newspapers older than 1980s' },
];

export default function CategoriesScreen({ navigation, route }: any) {
  const { mediaType } = route.params || {};
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    // Navigate to upload screen with media type and category
    navigation.navigate('Upload', {
      mediaType,
      category: category,
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Select Category</Text>
          {mediaType && (
            <Text style={styles.headerSubtitle}>Media: {mediaType}</Text>
          )}
        </View>
        <View style={styles.placeholder} />
      </View>

      {/* Categories Grid */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Choose a Category</Text>
        <Text style={styles.sectionSubtitle}>
          Select the category that best fits your content
        </Text>

        <View style={styles.grid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.card,
                selectedCategory?.id === category.id && styles.cardSelected,
              ]}
              onPress={() => handleCategorySelect(category)}
              activeOpacity={0.7}
            >
              <Text style={styles.emoji}>{category.emoji}</Text>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <Text style={styles.categoryDescription} numberOfLines={2}>
                {category.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#64748b',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSelected: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
    shadowColor: '#10b981',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  emoji: {
    fontSize: 40,
    textAlign: 'center',
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 16,
  },
});
