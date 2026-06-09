import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

// Responsive sizing
const getResponsiveSizes = () => {
  if (SCREEN_HEIGHT < 700) {
    return {
      titleFontSize: 40,
      titleLineHeight: 32,
      imageHeight: SCREEN_HEIGHT * 0.45,
      contentPaddingHorizontal: 20,
      buttonPadding: 20,
      bottomMargin: 16,
    };
  } else if (SCREEN_HEIGHT < 850) {
    return {
      titleFontSize: 48,
      titleLineHeight: 40,
      imageHeight: SCREEN_HEIGHT * 0.5,
      contentPaddingHorizontal: 24,
      buttonPadding: 20,
      bottomMargin: 24,
    };
  } else {
    return {
      titleFontSize: 56,
      titleLineHeight: 48,
      imageHeight: SCREEN_HEIGHT * 0.55,
      contentPaddingHorizontal: 28,
      buttonPadding: 20,
      bottomMargin: 32,
    };
  }
};

export default function GetStartedScreen() {
  const sizes = getResponsiveSizes();
  const router = useRouter();

  const handleGetStarted = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        {/* Background Strips */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Image source={require("../../assets/Vector.png")} style={[styles.vectorStrip, styles.strip1]} />
          <Image source={require("../../assets/Vector.png")} style={[styles.vectorStrip, styles.strip2]} />
          <Image source={require("../../assets/Vector.png")} style={[styles.vectorStrip, styles.strip3]} />
        </View>

        {/* Title Text */}
        <View style={[styles.titleContainer, { paddingHorizontal: sizes.contentPaddingHorizontal }]}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              color: "#111111",
              fontSize: sizes.titleFontSize,
              lineHeight: sizes.titleLineHeight,
              letterSpacing: -2,
              paddingTop: 10,
              marginTop: -10,
            }}
          >
            Define{"\n"}yourself in{"\n"}your unique{"\n"}way.
          </Text>
        </View>

        <View style={[styles.imageContainer, { alignItems: 'flex-end' }]}>
          <Image
            source={require("../../assets/heroImage.png")}
            style={{
              width: SCREEN_WIDTH * 1.2,
              height: sizes.imageHeight * 1.6,
              resizeMode: "contain",
              transform: [{ translateX: 60 }, { translateY: -22 }],
            }}
          />
        </View>

        {/* Button */}
        <View style={[styles.bottomContainer, { paddingHorizontal: sizes.contentPaddingHorizontal, paddingBottom: sizes.bottomMargin }]}>
          <TouchableOpacity
            style={[
              styles.getStartedButton,
              { paddingVertical: sizes.buttonPadding },
            ]}
            activeOpacity={0.85}
            onPress={handleGetStarted}
          >
            <Text style={styles.buttonText}>Get Started</Text>
            <View style={[styles.arrowContainer, { transform: [{ rotate: "-30deg" }] }]}>
              <Feather name="arrow-right" size={24} color="#111111" />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

/* ----------------------------- STYLES ----------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    backgroundColor: "#FFFFFF",
  },
  contentContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
  },
  titleContainer: {
    paddingTop: 40,
    paddingBottom: 20,
    zIndex: 0,
  },
  vectorStrip: {
    position: "absolute",
    resizeMode: "contain",
    opacity: 0.3,
    zIndex: 0,
    width: SCREEN_WIDTH * 2,
    height: SCREEN_HEIGHT * 1.2,
    left: -SCREEN_WIDTH * 0.5,
  },
  strip1: {
    top: "15%",
    transform: [{ rotate: "15deg" }],
  },
  strip2: {
    top: "20%",
    transform: [{ rotate: "17deg" }],
  },
  strip3: {
    top: "25%",
    transform: [{ rotate: "18deg" }],
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -20,
    zIndex: 1,
  },
  bottomContainer: {
    paddingTop: 0,
    zIndex: 5,
  },
  getStartedButton: {
    width: "100%",
    backgroundColor: "#181a1aff",
    borderRadius: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginTop: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Inter_500Medium",
  },
  arrowContainer: {
    position: "absolute",
    right: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
});
