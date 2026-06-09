import React from 'react';
import { View, Text, StyleSheet, Modal, Pressable, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// @ts-ignore
import ConfettiCannon from 'react-native-confetti-cannon';
import useTheme from '../../hooks/useTheme';

const { width } = Dimensions.get('window');

interface SuccessModalProps {
  visible: boolean;
  onClose?: () => void;
  onButtonPress?: () => void;
  title?: string;
  message?: string;
  buttonText?: string;
  showConfetti?: boolean;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  visible,
  onClose,
  onButtonPress,
  title = 'Congratulations!',
  message = 'Success!',
  buttonText = 'Thanks',
  showConfetti = true,
}) => {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }]}>
          <View style={styles.successIconContainer}>
            <Ionicons name="checkmark-sharp" size={40} color="#22C55E" />
          </View>
          <Text style={[styles.modalTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
            {message}
          </Text>
          <Pressable style={styles.modalButton} onPress={onButtonPress || onClose}>
            <Text style={styles.modalButtonText}>{buttonText}</Text>
          </Pressable>
        </View>
        {visible && showConfetti && (
          <ConfettiCannon
            count={50}
            origin={{ x: width / 2, y: -20 }}
            colors={['#000000', '#111111', '#222222', '#333333']}
            fadeOut
            fallSpeed={3000}
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  successIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#DCFCE7',
    borderWidth: 4,
    borderColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    marginTop: 16,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButton: {
    width: '100%',
    backgroundColor: '#111111',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontFamily: 'Inter_500Medium',
  },
});

export default SuccessModal;
