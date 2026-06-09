import React from 'react';
import { Modal as RNModal, View, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import useTheme from '../../../hooks/useTheme';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  children,
  className = '',
}) => {
  const { colors } = useTheme();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View 
          className="flex-1 justify-end"
          style={{ backgroundColor: colors.overlay }}
        >
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              className="w-full"
            >
              <View 
                className={`rounded-t-[32px] p-6 pb-10 overflow-hidden ${className}`}
                style={{ 
                  backgroundColor: colors.surfaceElevated,
                  maxHeight: SCREEN_HEIGHT * 0.85
                }}
              >
                {/* Drag Handle Indicator */}
                <View className="items-center mb-5">
                  <View 
                    className="w-12 h-1.5 rounded-full"
                    style={{ backgroundColor: colors.border }}
                  />
                </View>
                {children}
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
};

export default Modal;
