import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Dimensions, Platform } from 'react-native';
import { ArrowLeft, Bell, Phone, MapPin, X, Package } from 'lucide-react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS, interpolate, Extrapolation } from 'react-native-reanimated';
import Header from '../src/components/shared/Header';
import PremiumMap from '../src/components/map/PremiumMap';
import MapStyleSelector from '../src/components/map/MapStyleSelector';

const { width, height } = Dimensions.get('window');
const SPRING_CONFIG = { damping: 20, stiffness: 150, mass: 1 };
const MAX_WIDTH = width;
const MIN_WIDTH = 64;
const MAX_HEIGHT = 480;
const MIN_HEIGHT = 64;
const MIN_BOTTOM = 30;
const MIN_RIGHT = 20;

export default function TrackOrderScreen() {
  const progress = useSharedValue(0);

  const expandPanel = () => {
    progress.value = withSpring(0, SPRING_CONFIG);
  };

  const panGesture = Gesture.Pan()
    .onChange((event) => {
      if (progress.value === 0 && event.translationY > 0) {
        const p = Math.min(event.translationY / 150, 1);
        progress.value = p;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 50 || event.velocityY > 500) {
        progress.value = withSpring(1, SPRING_CONFIG);
      } else {
        progress.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      if (progress.value === 1) {
        runOnJS(expandPanel)();
      }
    });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const bottomSheetStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [MAX_WIDTH, MIN_WIDTH], Extrapolation.CLAMP),
    height: interpolate(progress.value, [0, 1], [MAX_HEIGHT, MIN_HEIGHT], Extrapolation.CLAMP),
    borderRadius: interpolate(progress.value, [0, 1], [24, MIN_WIDTH / 2], Extrapolation.CLAMP),
    bottom: interpolate(progress.value, [0, 1], [0, MIN_BOTTOM], Extrapolation.CLAMP),
    right: interpolate(progress.value, [0, 1], [0, MIN_RIGHT], Extrapolation.CLAMP),
  }));

  const contentOpacityStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5], [1, 0], Extrapolation.CLAMP),
    pointerEvents: progress.value > 0.5 ? 'none' : 'auto',
  }));

  const bubbleOpacityStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.5, 1], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.container}>
      {/* react-native-maps Premium Background Map */}
      <View style={styles.mapContainer}>
        <PremiumMap coordinates={{ latitude: 28.5355, longitude: 77.0266 }} />
      </View>

      {/* Header (Overlaid on Map) */}
      <View style={styles.headerWrapper}>
        <Header title="Track Order" showBell={true} onBackPress={() => router.back()} />
      </View>

      {/* Bottom Sheet */}
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.bottomSheet, bottomSheetStyle]}>

          <Animated.View style={[styles.sheetContent, contentOpacityStyle]}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Order Status</Text>
              <TouchableOpacity onPress={() => { progress.value = withSpring(1, SPRING_CONFIG); }}>
                <X size={24} color="#111" />
              </TouchableOpacity>
            </View>

            <View style={styles.timelineContainer}>
              {/* Packing Node */}
              <View style={styles.timelineRow}>
                <View style={styles.nodeWrapper}>
                  <View style={styles.nodeActiveOuter}>
                    <View style={styles.nodeActiveInner} />
                  </View>
                  <View style={[styles.line, styles.lineActive]} />
                </View>
                <View style={styles.nodeContent}>
                  <Text style={styles.nodeTitle}>Packing</Text>
                  <Text style={styles.nodeSubtitle}>Plot 12, Sector 4, Dwarka, New Delhi 110075</Text>
                </View>
              </View>

              {/* Picked Node */}
              <View style={styles.timelineRow}>
                <View style={styles.nodeWrapper}>
                  <View style={styles.nodeActiveOuter}>
                    <View style={styles.nodeActiveInner} />
                  </View>
                  <View style={[styles.line, styles.lineActive]} />
                </View>
                <View style={styles.nodeContent}>
                  <Text style={styles.nodeTitle}>Picked</Text>
                  <Text style={styles.nodeSubtitle}>NH-9, Delhi-Ghaziabad Border</Text>
                </View>
              </View>

              {/* In Transit Node (Current) */}
              <View style={styles.timelineRow}>
                <View style={styles.nodeWrapper}>
                  <View style={styles.nodeActiveOuter}>
                    <View style={styles.nodeActiveInner} />
                  </View>
                  <View style={[styles.line, styles.lineInactive]} />
                </View>
                <View style={styles.nodeContent}>
                  <Text style={styles.nodeTitle}>In Transit</Text>
                  <Text style={styles.nodeSubtitle}>NH-31, On the way to Katihar</Text>
                </View>
              </View>

              {/* Delivered Node */}
              <View style={styles.timelineRow}>
                <View style={styles.nodeWrapper}>
                  <View style={styles.nodeInactive} />
                </View>
                <View style={styles.nodeContent}>
                  <Text style={styles.nodeTitle}>Delivered</Text>
                  <Text style={styles.nodeSubtitle}>Chandawa, Katihar 854114, Bihar</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.profileSection}>
              <View style={[styles.avatar, { alignItems: 'center', justifyContent: 'center' }]}>
                <Image source={require('../assets/truck.png')} style={{ width: 28, height: 28 }} contentFit="contain" />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>Delivery Person</Text>
                <Text style={styles.profileRole}>FreeBie Support</Text>
              </View>
              <TouchableOpacity style={styles.callButton}>
                <Phone size={20} color="#111" fill="#111" />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Minimized Bubble Icon */}
          <Animated.View style={[styles.bubbleContainer, bubbleOpacityStyle]}>
            <Package size={24} color="#111" />
          </Animated.View>

        </Animated.View>
      </GestureDetector>

      {/* Floating Map Style Selector */}
      <MapStyleSelector />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  mapContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F5F5F5',
  },
  headerWrapper: {
    paddingTop: Platform.OS === 'android' ? 24 : 0,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    zIndex: 0,
  },
  bottomSheet: {
    position: 'absolute',
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 100,
    overflow: 'hidden',
  },
  sheetContent: {
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    width: MAX_WIDTH,
    height: MAX_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bubbleContainer: {
    position: 'absolute',
    width: MIN_WIDTH,
    height: MIN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    top: 0,
    left: 0,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sheetTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    color: '#111',
  },
  timelineContainer: {
    marginBottom: 8,
  },
  timelineRow: {
    flexDirection: 'row',
  },
  nodeWrapper: {
    width: 30,
    alignItems: 'center',
    marginRight: 16,
  },
  nodeActiveOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  nodeActiveInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#111',
  },
  nodeInactive: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#C4C4C4',
    backgroundColor: '#FFF',
    marginTop: 1,
  },
  line: {
    width: 1.5,
    flex: 1,
    marginVertical: 4,
  },
  lineActive: {
    backgroundColor: '#111',
  },
  lineInactive: {
    backgroundColor: '#E5E5E5',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#C4C4C4',
    width: 1,
  },
  nodeContent: {
    flex: 1,
    paddingBottom: 28,
  },
  nodeTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: '#111',
    marginBottom: 4,
  },
  nodeSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#888',
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 16,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  profileName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#111',
    marginBottom: 2,
  },
  profileRole: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#888',
  },
  callButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
