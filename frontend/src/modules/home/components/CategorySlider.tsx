import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import useTheme from '../../../hooks/useTheme';

export const CATEGORIES = ['All', 'Black', 'White', 'Blue', 'Brown', 'Grey', 'Orange'];

interface CategorySliderProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategorySlider: React.FC<CategorySliderProps> = ({ 
  selectedCategory, 
  onSelectCategory 
}) => {
  const { colors, isDark } = useTheme();

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map((category) => {
        const isSelected = selectedCategory === category;
        
        return (
          <TouchableOpacity
            key={category}
            activeOpacity={0.7}
            onPress={() => onSelectCategory(category)}
            style={[
              styles.chip,
              { 
                backgroundColor: isSelected ? colors.text : 'transparent',
                borderColor: isSelected ? colors.text : (isDark ? '#2C2C2E' : '#E5E5E5'),
                borderWidth: 1,
              }
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { 
                  color: isSelected ? colors.textInverse : colors.textSecondary,
                  fontFamily: isSelected ? 'Inter_600SemiBold' : 'Inter_400Regular'
                }
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    gap: 12,
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontSize: 14,
  },
});

export default CategorySlider;
