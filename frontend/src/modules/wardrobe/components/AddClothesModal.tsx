import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { X, Camera, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import useTheme from '../../../hooks/useTheme';
import { userService } from '../../../api/services/user.service';
import { wardrobeService } from '../services/wardrobeService';

interface AddClothesModalProps {
  visible: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  'T-Shirt', 'Shirt', 'Polo', 'Hoodie', 'Jacket', 'Sweater',
  'Jeans', 'Trousers', 'Shorts', 'Shoes', 'Sneakers', 'Accessories', 'Other'
];

export default function AddClothesModal({ visible, onClose }: AddClothesModalProps) {
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('T-Shirt');
  const [color, setColor] = useState('');
  const [brand, setBrand] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setName('');
    setImageUri(null);
    setCategory('T-Shirt');
    setColor('');
    setBrand('');
    setNotes('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const pickImage = async (source: 'camera' | 'gallery') => {
    try {
      let result;
      if (source === 'camera') {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
        if (permissionResult.granted === false) {
          Alert.alert('Permission needed', 'Camera permission is required to take photos.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 5],
          quality: 0.8,
        });
      } else {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted === false) {
          Alert.alert('Permission needed', 'Gallery permission is required to select photos.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 5],
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleSave = async () => {
    if (!color.trim()) {
      Alert.alert('Required', 'Please enter the color of the item.');
      return;
    }
    if (!imageUri) {
      Alert.alert('Required', 'Please select or take an image of the clothing item.');
      return;
    }

    setIsLoading(true);
    try {
      // 1. Upload image using existing upload system (profile image upload endpoint)
      const uploadRes = await userService.uploadProfileImage(imageUri);
      const imageUrl = uploadRes.data?.profileImageUrl;

      if (!imageUrl) {
        throw new Error('Failed to get uploaded image URL');
      }

      // 2. Create wardrobe item
      await wardrobeService.createWardrobeItem({
        name,
        imageUrl,
        category,
        color,
        brand,
        notes,
      });

      Alert.alert('Success', 'Item added to your wardrobe successfully!');
      handleClose();
    } catch (error) {
      console.error('Error saving wardrobe item:', error);
      Alert.alert('Error', 'Failed to save the clothing item. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Add Clothing Item</Text>
          <TouchableOpacity onPress={handleClose} disabled={isLoading}>
            <X color={colors.text} size={24} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Name */}
          <View style={styles.formGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.text }]}>Name</Text>
              <Text style={[styles.optionalText, { color: colors.textSecondary }]}>optional</Text>
            </View>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Favorite Summer Tee"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Category */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Category <Text style={styles.requiredStar}>*</Text>
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: category === cat ? '#000' : colors.surface,
                      borderColor: category === cat ? '#000' : colors.border
                    }
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={{ color: category === cat ? '#fff' : colors.text }}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Color */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>
              Color <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={color}
              onChangeText={setColor}
              placeholder="e.g. Black, Navy Blue"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Brand */}
          <View style={styles.formGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.text }]}>Brand</Text>
              <Text style={[styles.optionalText, { color: colors.textSecondary }]}>optional</Text>
            </View>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={brand}
              onChangeText={setBrand}
              placeholder="e.g. Nike, Zara"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Picture */}
          <View style={[styles.formGroup, { marginTop: 8 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Picture <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View style={styles.imageSection}>
              {imageUri ? (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.changeImageBtn}
                    onPress={() => setImageUri(null)}
                  >
                    <X color="#fff" size={16} />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={[styles.imagePlaceholder, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderStyle: 'dashed' }]}>
                  <TouchableOpacity style={[styles.imageBtn, { backgroundColor: '#000' }]} onPress={() => pickImage('camera')}>
                    <Camera color="#fff" size={24} />
                    <Text style={[styles.imageBtnText, { color: '#fff' }]}>Take Photo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.imageBtn, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginTop: 12 }]} onPress={() => pickImage('gallery')}>
                    <ImageIcon color={colors.text} size={24} />
                    <Text style={[styles.imageBtnText, { color: colors.text }]}>Choose Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Notes */}
          <View style={styles.formGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
              <Text style={[styles.optionalText, { color: colors.textSecondary }]}>optional</Text>
            </View>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Any additional details..."
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>

        </ScrollView>

        {/* Footer Buttons */}
        <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={[styles.footerBtn, { backgroundColor: colors.background, borderWidth: 1, borderColor: '#000' }]}
            onPress={handleClose}
            disabled={isLoading}
          >
            <Text style={{ color: '#000', fontWeight: '600', fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.footerBtn, { backgroundColor: '#000', opacity: isLoading ? 0.7 : 1 }]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Save Item</Text>}
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  formGroup: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  requiredStar: {
    color: '#FF3B30',
  },
  optionalText: {
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '400',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  imageSection: {
    alignItems: 'center',
  },
  imagePreviewContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: 16,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  changeImageBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    width: '100%',
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
  },
  imageBtnText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  footerBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
});
