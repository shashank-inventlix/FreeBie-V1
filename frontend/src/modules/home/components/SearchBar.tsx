import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, SlidersHorizontal, Mic } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import useTheme from '../../../hooks/useTheme';

interface SearchBarProps {
  onFilterPress?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onFilterPress }) => {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  const handleSearchPress = () => {
    router.push('/search');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={handleSearchPress}
        style={[styles.inputContainer, { 
          backgroundColor: isDark ? '#1C1C1E' : '#F5F5F5',
          borderColor: isDark ? '#2C2C2E' : '#E5E5E5'
        }]}
      >
        <Search size={20} color={colors.textSecondary} style={styles.icon} />
        <Text style={[styles.placeholder, { color: colors.textSecondary }]}>
          Search for clothes...
        </Text>
        <TouchableOpacity style={styles.micButton}>
          <Mic size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </TouchableOpacity>

      {onFilterPress && (
        <TouchableOpacity 
          activeOpacity={0.7}
          onPress={onFilterPress}
          style={[
            styles.filterButton, 
            { backgroundColor: '#000000ff' }
          ]}
        >
          <SlidersHorizontal size={20} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  icon: {
    marginRight: 10,
  },
  placeholder: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  micButton: {
    padding: 4,
  },
  filterButton: {
    width: 54,
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SearchBar;
