import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import useTheme from '@/hooks/useTheme';
import Header from '@/components/shared/Header';
import { wardrobeService, WardrobeItem } from '@/modules/wardrobe/services/wardrobeService';
import AddClothesModal from '@/modules/wardrobe/components/AddClothesModal';
import WardrobeItemDetailModal from '@/modules/wardrobe/components/WardrobeItemDetailModal';

export default function WardrobeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const CATEGORIES = ['All', 'T-Shirt', 'Shirt', 'Polo', 'Hoodie', 'Jacket', 'Sweater', 'Jeans', 'Trousers', 'Shorts', 'Shoes', 'Sneakers', 'Accessories', 'Other'];
  
  // Modals state
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const response = await wardrobeService.getWardrobeItems();
      setItems(response.data);
    } catch (error) {
      console.error('Failed to fetch wardrobe items', error);
      Alert.alert('Error', 'Could not load your wardrobe items.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Item', 'Are you sure you want to remove this item?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          try {
            await wardrobeService.deleteWardrobeItem(id);
            setItems(prev => prev.filter(item => item.id !== id));
            if (selectedItem?.id === id) {
              setSelectedItem(null);
            }
          } catch (error) {
            console.error('Failed to delete item', error);
            Alert.alert('Error', 'Failed to delete item');
          }
        }
      }
    ]);
  };

  const filteredItems = selectedCategory === 'All' ? items : items.filter(item => item.category === selectedCategory);

  const renderItem = ({ item }: { item: WardrobeItem }) => (
    <TouchableOpacity 
      style={[styles.itemCard, { backgroundColor: colors.surface }]}
      onPress={() => setSelectedItem(item)}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={[styles.itemCategory, { color: colors.text }]} numberOfLines={1}>{item.category}</Text>
        {(item.brand || item.color) && (
          <Text style={[styles.itemSubtext, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.brand ? `${item.brand} • ` : ''}{item.color || ''}
          </Text>
        )}
      </View>
      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => handleDelete(item.id)}
      >
        <Trash2 size={18} color={colors.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="My Wardrobe" />
      <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
      
      {!isLoading && items.length > 0 && (
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryPill,
                  { 
                    backgroundColor: selectedCategory === cat ? '#000' : colors.surface,
                    borderColor: selectedCategory === cat ? '#000' : colors.border
                  }
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={{ color: selectedCategory === cat ? '#fff' : colors.text, fontWeight: '500' }}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Your Wardrobe is Empty</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Add your favorite clothes to start building your digital wardrobe!</Text>
          
          <TouchableOpacity 
            style={[styles.emptyAddButton, { backgroundColor: colors.background, borderWidth: 1, borderColor: '#000' }]}
            onPress={() => setIsAddModalVisible(true)}
          >
            <Plus size={20} color="#000" />
            <Text style={[styles.emptyAddButtonText, { color: '#000' }]}>Add First Item</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={[
            styles.listContainer, 
            filteredItems.length === 0 && { flexGrow: 1, justifyContent: 'center' }
          ]}
          columnWrapperStyle={filteredItems.length > 0 ? styles.row : undefined}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={[styles.centerContainer, { flex: 1 }]}>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary, textAlign: 'center' }]}>No clothes found for this category.</Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button for adding more clothes if list is not empty */}
      {!isLoading && items.length > 0 && (
        <TouchableOpacity 
          style={[styles.fab, { backgroundColor: colors.background, borderWidth: 1, borderColor: '#000' }]}
          onPress={() => setIsAddModalVisible(true)}
          activeOpacity={0.8}
        >
          <Plus size={24} color="#000" />
        </TouchableOpacity>
      )}

      {/* Add Clothes Modal */}
      <AddClothesModal 
        visible={isAddModalVisible} 
        onClose={() => {
          setIsAddModalVisible(false);
          fetchItems(); // Refresh items after adding
        }} 
      />

      {/* Detail Modal */}
      {selectedItem && (
        <WardrobeItemDetailModal
          visible={!!selectedItem}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onDelete={() => handleDelete(selectedItem.id)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100, // space for FAB
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  itemCard: {
    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  itemImage: {
    width: '100%',
    aspectRatio: 4/5,
    backgroundColor: '#f0f0f0',
  },
  itemInfo: {
    padding: 12,
  },
  itemCategory: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemSubtext: {
    fontSize: 12,
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
  },
  emptyAddButtonText: {
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSeparator: {
    height: 1,
    width: '90%',
    alignSelf: 'center',
    marginBottom: 8,
  },
  categoriesContainer: {
    paddingVertical: 12,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
});
