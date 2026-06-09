import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Dimensions,
  Share,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, ImageLoadEventData } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { BlurView } from 'expo-blur';
import ImageViewing from 'react-native-image-viewing';
import * as FileSystem from 'expo-file-system/legacy';

import { useTheme } from '../../../src/hooks/useTheme';
import { useProductDetails } from '../../../src/hooks/useProductDetails';
import aiService from '../../../src/api/services/ai.service';
import { queryClient } from '../../../src/api/queryClient';
import AITransitionOverlay from '../../../src/modules/try-on/components/AITransitionOverlay';
import { Header } from '../../../src/components/shared/Header';
import useAuth from '../../../src/hooks/useAuth';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_SIZE = (SCREEN_WIDTH - 48 - 16) / 2;

export default function TryOnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user } = useAuth();

  const { id, garmentUrl: initialGarmentUrl } = useLocalSearchParams<{
    id: string;
    garmentUrl?: string;
  }>();

  // 1. Fetch product details
  const { data: product, isLoading: isProductLoading } = useProductDetails(id || '');

  // 2. Local State
  const [userImage, setUserImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultAspectRatio, setResultAspectRatio] = useState<number>(3 / 4);
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showIntro, setShowIntro] = useState(true);

  const garmentUrl = initialGarmentUrl || product?.thumbnail || '';

  // Animations
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTranslateY = useRef(new Animated.Value(50)).current;
  const inputsOpacity = useRef(new Animated.Value(1)).current;
  const resultOpacity = useRef(new Animated.Value(0)).current;
  const resultScale = useRef(new Animated.Value(0.95)).current;

  // Handle toast animations manually
  useEffect(() => {
    if (toastMessage) {
      Animated.parallel([
        Animated.spring(toastOpacity, { toValue: 1, useNativeDriver: true }),
        Animated.spring(toastTranslateY, { toValue: 0, useNativeDriver: true })
      ]).start();
      
      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.spring(toastOpacity, { toValue: 0, useNativeDriver: true }),
          Animated.spring(toastTranslateY, { toValue: 50, useNativeDriver: true })
        ]).start(() => setToastMessage(null));
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const moveAnim = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;

  // Handle generation button animation
  useEffect(() => {
    if (isGenerating) {
      Animated.spring(moveAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
      }).start();

      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinAnim.stopAnimation();
      spinAnim.setValue(0);
      Animated.spring(moveAnim, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    }
  }, [isGenerating, moveAnim, spinAnim]);

  // Handle views animations
  useEffect(() => {
    if (resultImage) {
      Animated.timing(inputsOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        Animated.parallel([
          Animated.spring(resultOpacity, { toValue: 1, useNativeDriver: true }),
          Animated.spring(resultScale, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
        ]).start();
      });
    } else {
      Animated.timing(resultOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        resultScale.setValue(0.95);
        Animated.spring(inputsOpacity, { toValue: 1, useNativeDriver: true }).start();
      });
    }
  }, [resultImage]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  const pickImage = async (useCamera: boolean = false) => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      let permissionResult;
      if (useCamera) {
        permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      } else {
        permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      }

      if (!permissionResult.granted) {
        showToast(`Permission to access ${useCamera ? 'camera' : 'gallery'} is required.`);
        return;
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      };

      const result = useCamera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setUserImage(result.assets[0].uri);
        setResultImage(null);
      }
    } catch (error) {
      console.error('Image picking error:', error);
      showToast('An error occurred while picking your image.');
    }
  };

  const activeUserImage = userImage || user?.profileImageUrl;

  const handleGenerate = async () => {
    if (!activeUserImage || !id || !garmentUrl) return;

    try {
      setIsGenerating(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const response = await aiService.generateVirtualTryOn(
        userImage, // Pass null if they are relying on profileImageUrl, backend will handle it
        product?.productId || id,
        garmentUrl
      );

      if (response.success && response.data?.resultUrl) {
        setResultImage(response.data.resultUrl);
        // Invalidate history to make sure new try-on appears in History screen instantly
        queryClient.invalidateQueries({ queryKey: ['tryOnHistory'] });
        queryClient.invalidateQueries({ queryKey: ['history'] });
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        showToast('Generation completed but returned invalid result.');
      }
    } catch (error: any) {
      console.error('[TryOnScreen] Generation failed:', error);
      const apiMessage = error?.response?.data?.message || error?.message || 'Failed to generate try-on.';
      showToast(apiMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveResult = async () => {
    if (!resultImage) return;
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        showToast('Storage permission is required to save images.');
        return;
      }

      showToast('Downloading...');
      const fileUri = FileSystem.cacheDirectory + 'tryon-result-' + Date.now() + '.jpg';
      const downloadedFile = await FileSystem.downloadAsync(resultImage, fileUri);
      
      if (downloadedFile.status === 200) {
        await MediaLibrary.saveToLibraryAsync(downloadedFile.uri);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showToast('Image saved successfully to your gallery!');
      } else {
        showToast('Failed to download image.');
      }
    } catch (e) {
      console.error('Save error:', e);
      showToast('Failed to save image.');
    }
  };

  const handleShareResult = async () => {
    if (!resultImage) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const fileUri = FileSystem.cacheDirectory + 'tryon-result-share.jpg';
      const downloadedFile = await FileSystem.downloadAsync(resultImage, fileUri);
      
      if (downloadedFile.status === 200) {
        await Sharing.shareAsync(downloadedFile.uri, {
          dialogTitle: 'Share your Virtual Try-On! 👗⚡',
        });
      } else {
        showToast('Failed to download image for sharing.');
      }
    } catch (e) {
      console.error('Share error:', e);
      showToast('Failed to share.');
    }
  };

  const handleReset = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUserImage(null);
    setResultImage(null);
  };

  if (isProductLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color="#FF007F" />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading outfit details...
        </Text>
      </View>
    );
  }

  const aiGradient = ['#8A2BE2', '#FF007F', '#00F0FF'] as const;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <Header title="Virtual Try On" showBell={false} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {showIntro && (
          <View style={[styles.introCard, { backgroundColor: isDark ? '#1C1C28' : '#F9F9FB', borderColor: colors.border }]}>
            <View style={[styles.introHeaderRow, { justifyContent: 'space-between' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={[styles.introIconGlow, { backgroundColor: '#000000' }]}>
                  <Image source={require('../../../assets/vec.png')} style={{ width: 14, height: 14, tintColor: '#FFFFFF' }} contentFit="contain" />
                </View>
                <Text style={[styles.introTitle, { color: colors.text }]}>Holographic Try-On</Text>
              </View>
              <Pressable onPress={() => setShowIntro(false)} hitSlop={10}>
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>
            <Text style={[styles.introDesc, { color: colors.textSecondary }]}>
              Upload a clear, front-facing selfie in good lighting. Our neural fitting engine will instantly drape the garment onto you.
            </Text>
          </View>
        )}

        {!resultImage ? (
          <Animated.View style={[styles.gridRow, { opacity: inputsOpacity }]}>
            <View style={styles.cardWrapper}>
              <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>Selected Item</Text>
              <View style={[styles.imageFrame, { borderColor: colors.border, backgroundColor: isDark ? '#1C1C28' : '#F1F1F5' }]}>
                <Image source={garmentUrl} style={styles.frameImage} contentFit="cover" transition={300} />
                <View style={styles.garmentBadge}>
                  <Text style={styles.garmentBadgeText}>{product?.title || 'Garment'}</Text>
                </View>
              </View>
            </View>

            <View style={styles.cardWrapper}>
              <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>Your Photo</Text>
              {activeUserImage ? (
                <View style={[styles.imageFrame, { borderColor: '#FF007F', backgroundColor: isDark ? '#1C1C28' : '#F1F1F5' }]}>
                  <Image source={{ uri: activeUserImage }} style={styles.frameImage} contentFit="cover" transition={300} />
                  <Pressable onPress={handleReset} style={styles.clearImageButton}>
                    <Ionicons name="close" size={16} color="#FFFFFF" />
                  </Pressable>
                </View>
              ) : (
                <View style={[styles.uploadPlaceholderFrame, { borderColor: colors.border, backgroundColor: isDark ? '#1C1C28' : '#F9F9FB' }]}>
                  <Ionicons name="camera-outline" size={28} color={isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'} style={{ marginBottom: 12 }} />
                  <Pressable onPress={() => pickImage(true)} style={[styles.pickerBtn, { backgroundColor: '#000000' }]}>
                    <Text style={[styles.pickerBtnText, { color: '#FFFFFF' }]}>Take Selfie</Text>
                  </Pressable>
                  <Pressable onPress={() => pickImage(false)} style={styles.pickerTextLink}>
                    <Text style={[styles.pickerTextLinkVal, { color: '#000000' }]}>Choose Gallery</Text>
                  </Pressable>
                </View>
              )}
            </View>
          </Animated.View>
        ) : (
          <Animated.View style={[styles.resultContainer, { opacity: resultOpacity, transform: [{ scale: resultScale }] }]}>
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>Virtual Try-On Result</Text>
            <View style={[styles.resultViewWrapper, { aspectRatio: resultAspectRatio }]}>
                <View style={[styles.resultInnerFrame, { backgroundColor: isDark ? '#12121E' : '#F1F1F5', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20 }]}>
                  <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setIsImageViewerVisible(true)}>
                    <Image 
                      source={{ uri: resultImage }} 
                      style={styles.resultImage} 
                      contentFit="cover" 
                      transition={400} 
                      onLoad={(e: ImageLoadEventData) => {
                        if (e.source.width && e.source.height) {
                          setResultAspectRatio(e.source.width / e.source.height);
                        }
                      }}
                    />
                  </Pressable>
                  
                  {/* Premium AI Synthesized Badge */}
                  <View style={styles.aiResultBadge}>
                    <Image source={require('../../../assets/vec.png')} style={{ width: 14, height: 14, tintColor: '#FFFFFF', marginRight: 6 }} contentFit="contain" />
                    <Text style={styles.aiResultBadgeText}>AI Synthesized</Text>
                  </View>

                  {/* Glassmorphism Floating Actions */}
                  <View style={styles.floatingActionsContainer}>
                    <Pressable onPress={handleSaveResult} style={styles.glassButtonWrapper}>
                      <BlurView intensity={isDark ? 30 : 60} tint={isDark ? "dark" : "light"} style={styles.glassButton}>
                        <Ionicons name="download-outline" size={20} color={isDark ? "#FFFFFF" : "#000000"} />
                      </BlurView>
                    </Pressable>
                    
                    <Pressable onPress={handleShareResult} style={styles.glassButtonWrapper}>
                      <BlurView intensity={isDark ? 30 : 60} tint={isDark ? "dark" : "light"} style={styles.glassButton}>
                        <Ionicons name="share-social-outline" size={20} color={isDark ? "#FFFFFF" : "#000000"} />
                      </BlurView>
                    </Pressable>
                  </View>

                </View>
            </View>
            
            <View style={styles.actionWrapper}>
              <Pressable onPress={handleReset} style={({ pressed }) => [styles.resetButton, { backgroundColor: isDark ? '#FFFFFF' : '#181a1aff', opacity: pressed ? 0.8 : 1 }]}>
                <Text style={[styles.resetButtonText, { color: isDark ? '#111111' : '#FFFFFF' }]}>Try Another Photo</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {!resultImage && (
          <View style={styles.actionWrapper}>
            <Pressable disabled={!activeUserImage || isGenerating} onPress={handleGenerate} style={({ pressed }) => [styles.generateButtonContainer, (!activeUserImage) && styles.disabledBtn]}>
              <View style={[styles.getStartedButton, { backgroundColor: isDark ? '#FFFFFF' : '#181a1aff' }]}>
                
                <Animated.Text style={[styles.buttonText, { 
                  color: isDark ? '#111111' : '#FFFFFF',
                  opacity: moveAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })
                }]}>
                  Generate Try On
                </Animated.Text>

                <Animated.View style={[
                  styles.arrowContainer,
                  {
                    backgroundColor: isDark ? '#111111' : '#FFFFFF',
                    transform: [
                      {
                        translateX: moveAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, -((SCREEN_WIDTH - 48) / 2 - 30)]
                        })
                      },
                      {
                        scale: moveAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] })
                      },
                      {
                        rotate: spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })
                      }
                    ]
                  }
                ]}>
                  <Image source={require('../../../assets/vec.png')} style={{ width: 18, height: 18, tintColor: isDark ? '#FFFFFF' : '#111111' }} contentFit="contain" />
                </Animated.View>

              </View>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Floating Alert/Toast notification */}
      <Animated.View style={[styles.toastContainer, { backgroundColor: isDark ? 'rgba(28, 28, 44, 0.95)' : 'rgba(18, 18, 18, 0.95)', opacity: toastOpacity, transform: [{ translateY: toastTranslateY }] }]}>
        <Text style={styles.toastText}>{toastMessage}</Text>
      </Animated.View>

      {resultImage && (
        <ImageViewing
          images={[{ uri: resultImage }]}
          imageIndex={0}
          visible={isImageViewerVisible}
          onRequestClose={() => setIsImageViewerVisible(false)}
          swipeToCloseEnabled={true}
          doubleTapToZoomEnabled={true}
        />
      )}

      <AITransitionOverlay visible={isGenerating} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { fontSize: 14, fontWeight: '600', fontFamily: 'Mona-Sans', marginTop: 12 },
  backButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  scrollContent: { padding: 24 },
  introCard: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 28 },
  introHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  introIconGlow: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  introTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'Mona-Sans' },
  introDesc: { fontSize: 13, lineHeight: 18, fontFamily: 'Mona-Sans' },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  cardWrapper: { width: CARD_SIZE },
  cardLabel: { fontSize: 12, fontWeight: '700', fontFamily: 'Mona-Sans', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  imageFrame: { width: CARD_SIZE, height: CARD_SIZE * 1.33, borderRadius: 16, borderWidth: 1.5, overflow: 'hidden', position: 'relative' },
  frameImage: { width: '100%', height: '100%' },
  garmentBadge: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.65)', paddingVertical: 6, paddingHorizontal: 8 },
  garmentBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold', fontFamily: 'Mona-Sans', textAlign: 'center' },
  clearImageButton: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  uploadPlaceholderFrame: { width: CARD_SIZE, height: CARD_SIZE * 1.33, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 12 },
  pickerBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginBottom: 8 },
  pickerBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold', fontFamily: 'Mona-Sans' },
  pickerTextLink: { paddingVertical: 4 },
  pickerTextLinkVal: { fontSize: 11, fontWeight: 'bold', fontFamily: 'Mona-Sans' },
  resultContainer: { alignItems: 'center', marginBottom: 32, width: '100%' },
  resultViewWrapper: { width: '90%', maxWidth: 500, alignItems: 'center' },
  resultInnerFrame: { width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', position: 'relative' },
  resultImage: { width: '100%', height: '100%' },
  aiResultBadge: { position: 'absolute', top: 16, left: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(51, 51, 51, 0.85)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  aiResultBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', fontFamily: 'Mona-Sans' },
  floatingActionsContainer: { position: 'absolute', bottom: 16, right: 16, flexDirection: 'row', gap: 12 },
  glassButtonWrapper: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 5 },
  glassButton: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  actionWrapper: { width: '100%', marginTop: 28 },
  resetButton: { width: '100%', height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  resetButtonText: { fontSize: 16, fontWeight: '600', fontFamily: 'Inter_600Medium' },
  generateButtonContainer: { width: '100%', height: 56, overflow: 'hidden' },
  disabledBtn: { opacity: 0.65 },
  getStartedButton: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "Inter_600Medium",
  },
  arrowContainer: {
    position: "absolute",
    right: 6,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  toastContainer: { position: 'absolute', bottom: 50, left: 24, right: 24, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 25, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6, zIndex: 9999 },
  toastText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600', fontFamily: 'Mona-Sans', textAlign: 'center' },
});
