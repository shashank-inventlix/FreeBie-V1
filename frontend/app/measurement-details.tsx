import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform, Image, Animated, Dimensions, DeviceEventEmitter } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, MessageSquare, Plus, RefreshCw, Box } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import client from '../src/api/axios/client';
import ENDPOINTS from '../src/api/endpoints';
import { queryClient } from '../src/api/queryClient';
import Header from '../src/components/shared/Header';
import useTheme from '../src/hooks/useTheme';
import AITransitionOverlay from '../src/modules/try-on/components/AITransitionOverlay';

export default function MeasurementDetailsScreen() {
  const router = useRouter();
  const { data, conversationId } = useLocalSearchParams();
  const { colors } = useTheme();
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  let result: any = {};
  try {
    if (data && typeof data === 'string') {
      result = JSON.parse(data);
    }
  } catch (e) {
    console.error(e);
  }

  const raw = result.raw_measurements || result.measurements || {};
  const rec = result.recommended_sizes || {};
  const bodyType = result.body_type || 'Average';

  const sizeEntries = [
    { key: 'shirt_size', label: 'Shirt' },
    { key: 'trouser_size', label: 'Trouser' },
    { key: 'blazer_size', label: 'Blazer' },
  ].filter(s => rec[s.key]);

  // FAB Animation state
  const [isOpen, setIsOpen] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isGeneratingAvatar) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
        ])
      ).start();
    }
  }, [isGeneratingAvatar]);

  const toggleMenu = () => {
    const toValue = isOpen ? 0 : 1;
    Animated.spring(animation, {
      toValue,
      friction: 6,
      useNativeDriver: false
    }).start();
    setIsOpen(!isOpen);
  };

  const { width: screenWidth } = Dimensions.get('window');
  const fabWidth = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [60, screenWidth * 0.9]
  });

  const rotation = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg']
  });

  const handleGenerateAvatar = async () => {
    setIsGeneratingAvatar(true);
    // Add a tiny delay for visual effect of button press before transition
    await new Promise(res => setTimeout(res, 300));
    setIsGeneratingAvatar(false);
    
    router.push({
      pathname: '/avatar-viewer',
      params: { 
        action: 'generate',
        data: JSON.stringify(result)
      }
    });
  };

  const handleContinueToChat = async () => {
    setIsSubmitting(true);
    try {
      let activeId = conversationId;
      if (!activeId || activeId === 'undefined' || activeId === 'null') {
        const startRes = await client.post(ENDPOINTS.CHAT.START_SESSION);
        if (startRes.data.success) {
          activeId = startRes.data.data._id;
        } else {
          throw new Error('Failed to start chat session');
        }
      }

      const message = `Here are my body measurements:
Shoulder: ${raw.shoulder} cm
Chest: ${raw.chest} cm
Waist: ${raw.waist} cm
Hips: ${raw.hip} cm
Arm Length: ${raw.arm_length} cm
Inseam: ${raw.inseam} cm

My body type is ${bodyType}. 
Recommended Top Size: ${rec.top_size_label}
Recommended Bottom Size: ${rec.bottom_size_label}

Please give me some styling advice based on these measurements.`;

      DeviceEventEmitter.emit('START_CHAT_TRANSITION', {
        conversationId: activeId,
        autoMessage: message
      });

      setTimeout(() => {
        setIsSubmitting(false);
      }, 1500);

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not integrate measurements with chat.");
      setIsSubmitting(false);
    }
  };

  const formatCm = (val: any) => val ? `${val.toFixed(1)}cm` : '--';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header 
        title="Measurement Details" 
        onBackPress={() => router.replace('/measurement-camera')}
      />
      <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Body Image Map */}
        <View style={styles.imageContainer}>
          <Image 
            source={require('../assets/body.jpg')} 
            style={styles.bodyImage} 
            resizeMode="contain" 
          />
          
          <View style={[styles.labelBadge, { top: '16%', left: '15%' }]}>
            <Text style={styles.labelText}>Shoulder</Text>
            <Text style={styles.labelValue}>{formatCm(raw.shoulder)}</Text>
          </View>

          <View style={[styles.labelBadge, { top: '22%', right: '12%' }]}>
            <Text style={styles.labelText}>Chest</Text>
            <Text style={styles.labelValue}>{formatCm(raw.chest)}</Text>
          </View>

          <View style={[styles.labelBadge, { top: '35%', right: '15%' }]}>
            <Text style={styles.labelText}>Waist</Text>
            <Text style={styles.labelValue}>{formatCm(raw.waist)}</Text>
          </View>

          <View style={[styles.labelBadge, { top: '47%', left: '25%' }]}>
            <Text style={styles.labelText}>Hips</Text>
            <Text style={styles.labelValue}>{formatCm(raw.hip)}</Text>
          </View>

          <View style={[styles.labelBadge, { top: '42%', left: '0%' }]}>
            <Text style={styles.labelText}>Arm</Text>
            <Text style={styles.labelValue}>{formatCm(raw.arm_length)}</Text>
          </View>

          <View style={[styles.labelBadge, { top: '75%', right: '22%' }]}>
            <Text style={styles.labelText}>Inseam</Text>
            <Text style={styles.labelValue}>{formatCm(raw.inseam)}</Text>
          </View>
        </View>

        {/* Clean Table for Recommendations */}
        <View style={styles.tableCard}>
          <Text style={styles.tableTitle}>Size Guide & Profile</Text>
          <View style={styles.divider} />
          
          {sizeEntries.map(s => (
            <View key={s.key}>
              <View style={styles.tableRow}>
                <Text style={styles.tableLabel}>{s.label}</Text>
                <Text style={styles.tableValue}>{rec[s.key]}</Text>
              </View>
              <View style={styles.divider} />
            </View>
          ))}
          
          <View style={styles.tableRow}>
            <Text style={styles.tableLabel}>Body Type</Text>
            <Text style={styles.tableValue}>{bodyType}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Expandable Glassmorphism FAB */}
      <Animated.View style={[styles.fabContainer, { width: fabWidth, right: screenWidth * 0.05 }]}>
        <BlurView intensity={80} tint="light" style={styles.fabBlur}>
          <View style={styles.fabInner}>
            
            {/* Actions (Only visible when expanded) */}
            {isOpen && (
              <View style={styles.fabActions}>
                <TouchableOpacity onPress={handleGenerateAvatar} disabled={isGeneratingAvatar} style={styles.fabActionBtnTouch}>
                  <View style={styles.fabActionBtn}>
                    {isGeneratingAvatar ? <ActivityIndicator color="#FFF" size="small" /> : <Box size={22} color="#FFF" />}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleContinueToChat} disabled={isSubmitting} style={styles.fabActionBtnTouch}>
                  <View style={styles.fabActionBtn}>
                    {isSubmitting ? <ActivityIndicator color="#d3d3d3ff" size="small" /> : <MessageSquare size={22} color="#FFF" />}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.replace('/measurement-camera')} style={styles.fabActionBtnTouch}>
                  <View style={styles.fabActionBtn}>
                    <RefreshCw size={22} color="#FFF" />
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* Toggle Button */}
            <TouchableOpacity style={styles.fabToggle} onPress={toggleMenu} activeOpacity={0.8}>
              <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                <Plus size={28} color="#FFF" />
              </Animated.View>
            </TouchableOpacity>

          </View>
        </BlurView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1 
  },
  headerSeparator: {
    height: 1,
    width: '90%',
    alignSelf: 'center',
    marginBottom: 8,
  },
  scrollContent: { 
    padding: 20, 
    paddingBottom: 120 
  },
  imageContainer: {
    height: 450,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 30,
  },
  bodyImage: {
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  labelBadge: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  labelText: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  labelValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '700',
  },
  tableCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  tableTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  tableLabel: {
    fontSize: 15,
    color: '#4B5563',
    fontWeight: '500',
  },
  tableValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    height: 62,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
    backgroundColor: 'transparent',
  },
  fabBlur: {
    flex: 1,
    borderRadius: 30,
    backgroundColor: 'rgba(241, 241, 241, 0.91)',
  },
  fabInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fabActions: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingLeft: 10,
  },
  fabActionBtnTouch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  fabActionBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  fabToggle: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 30,
  },
  generatingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  pulseContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  pulseInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  generatingText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    marginTop: 10,
  },
  generatingSubtext: {
    fontSize: 14,
    color: '#CCC',
    marginTop: 8,
  }
});
