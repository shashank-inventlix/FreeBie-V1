import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, PanResponder, Dimensions } from 'react-native';
import { X } from 'lucide-react-native';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const FilterModal: React.FC<FilterModalProps> = ({ visible, onClose, onApply }) => {
  const [sortBy, setSortBy] = useState('Relevance');
  const sortOptions = ['Relevance', 'Price: Low - High', 'Price: High - Low'];

  // Size State
  const [selectedSize, setSelectedSize] = useState('L');
  const sizeOptions = ['S', 'M', 'L', 'XL', 'XXL'];

  // Price Slider State (0 to 1)
  const [leftThumbPos, setLeftThumbPos] = useState(0);
  const [rightThumbPos, setRightThumbPos] = useState(1);
  const minPrice = 0;
  const maxPrice = 100;
  
  // Real prices
  const currentMinPrice = Math.round(minPrice + leftThumbPos * (maxPrice - minPrice));
  const currentMaxPrice = Math.round(minPrice + rightThumbPos * (maxPrice - minPrice));

  // Refs for robust PanResponder interaction (avoids stale closures)
  const sliderWidthRef = useRef(0);
  const leftThumbPosRef = useRef(0);
  const rightThumbPosRef = useRef(1);
  const leftStartRef = useRef(0);
  const rightStartRef = useRef(1);

  // Sync state back to refs if they ever reset (like when opening modal)
  useEffect(() => {
    if (visible) {
      // Optional: reset to defaults when modal opens, or keep previous state.
    }
  }, [visible]);

  const leftPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        leftStartRef.current = leftThumbPosRef.current;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (sliderWidthRef.current === 0) return;
        const deltaPos = gestureState.dx / sliderWidthRef.current;
        let newPos = leftStartRef.current + deltaPos;
        // Clamp between 0 and slightly behind right thumb
        newPos = Math.max(0, Math.min(newPos, rightThumbPosRef.current - 0.05));
        leftThumbPosRef.current = newPos;
        setLeftThumbPos(newPos);
      },
    })
  ).current;

  const rightPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        rightStartRef.current = rightThumbPosRef.current;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (sliderWidthRef.current === 0) return;
        const deltaPos = gestureState.dx / sliderWidthRef.current;
        let newPos = rightStartRef.current + deltaPos;
        // Clamp between slightly ahead of left thumb and 1
        newPos = Math.max(leftThumbPosRef.current + 0.05, Math.min(newPos, 1));
        rightThumbPosRef.current = newPos;
        setRightThumbPos(newPos);
      },
    })
  ).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.dragHandle} />
          
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={20} color="#000" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.headerSeparator} />

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Sort By Section */}
            <Text style={styles.sectionTitle}>Sort By</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sortOptionsContainer}
            >
              {sortOptions.map((option) => {
                const isActive = sortBy === option;
                return (
                  <TouchableOpacity
                    key={option}
                    style={[styles.sortChip, isActive && styles.sortChipActive]}
                    onPress={() => setSortBy(option)}
                  >
                    <Text style={[styles.sortChipText, isActive && styles.sortChipTextActive]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.sectionSeparator} />

            {/* Price Range Section */}
            <View style={styles.priceHeader}>
              <Text style={styles.sectionTitle}>Price</Text>
              <Text style={styles.priceRangeText}>$ {currentMinPrice} - $ {currentMaxPrice}</Text>
            </View>
            
            {/* Custom Interactive Slider */}
            <View 
              style={styles.sliderContainer}
              onLayout={(e) => {
                sliderWidthRef.current = e.nativeEvent.layout.width;
              }}
            >
              <View style={styles.sliderTrackBackground} />
              
              <View 
                style={[
                  styles.sliderTrackActive, 
                  { 
                    left: `${leftThumbPos * 100}%`,
                    width: `${(rightThumbPos - leftThumbPos) * 100}%` 
                  }
                ]} 
              />
              
              <View 
                {...leftPanResponder.panHandlers}
                hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                style={[styles.sliderThumb, { left: `${leftThumbPos * 100}%`, transform: [{ translateX: -12 }] }]} 
              />
              
              <View 
                {...rightPanResponder.panHandlers}
                hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                style={[styles.sliderThumb, { left: `${rightThumbPos * 100}%`, transform: [{ translateX: -12 }] }]} 
              />
            </View>

            <View style={styles.sectionSeparator} />

            {/* Size Section (Static Bubbles) */}
            <View style={styles.sizeSection}>
              <Text style={styles.sectionTitle}>Size</Text>
            </View>

            <View style={styles.sizeOptionsContainer}>
              {sizeOptions.map(size => (
                <TouchableOpacity 
                  key={size}
                  style={[styles.sizeOption, selectedSize === size && styles.sizeOptionActive]}
                  onPress={() => setSelectedSize(size)}
                >
                  <Text style={[styles.sizeOptionText, selectedSize === size && styles.sizeOptionTextActive]}>
                    {size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.sectionSeparator} />
            
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => {
                onApply({ sortBy, minPrice: currentMinPrice, maxPrice: currentMaxPrice, size: selectedSize });
                onClose();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%', // Allows it to be smaller if content fits, but scrolls if needed
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E5E5',
    alignSelf: 'center',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerSeparator: {
    width: '90%',
    height: 1,
    backgroundColor: '#F0F0F0',
    alignSelf: 'center',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_600Medium',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600Medium',
    color: '#000',
    marginBottom: 0,
  },
  sortOptionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  sortChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  sortChipActive: {
    backgroundColor: '#111111',
    borderColor: '#111111',
  },
  sortChipText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#111111',
  },
  sortChipTextActive: {
    color: '#FFFFFF',
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 24,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  priceRangeText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#888',
  },
  sliderContainer: {
    height: 30,
    justifyContent: 'center',
    position: 'relative',
    marginHorizontal: 10,
  },
  sliderTrackBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
  },
  sliderTrackActive: {
    position: 'absolute',
    height: 4,
    backgroundColor: '#111111',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  sizeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sizeDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  sizeDropdownText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#666',
  },
  sizeOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  sizeOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sizeOptionActive: {
    backgroundColor: '#111111',
    borderColor: '#111111',
  },
  sizeOptionText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#111111',
  },
  sizeOptionTextActive: {
    color: '#FFFFFF',
  },
  footer: {
    padding: 24,
    paddingTop: 12,
    paddingBottom: 36,
  },
  applyButton: {
    height: 54,
    borderRadius: 12,
    backgroundColor: '#111111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600Medium',
    color: '#FFFFFF',
  },
});

export default FilterModal;
