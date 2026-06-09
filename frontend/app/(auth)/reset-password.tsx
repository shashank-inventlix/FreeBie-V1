import React, { useState } from 'react';
import { View, Text, Alert, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Modal } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { resetPasswordSchema, ResetPasswordInput } from '../../src/modules/auth/schemas/auth.schemas';
import authService from '../../src/api/services/auth.service';
import { getErrorMessage } from '../../src/utils/errorHandler';
import { logger } from '../../src/utils/logger';

// Components
import ScreenWrapper from '../../src/components/layouts/ScreenWrapper';
import SuccessModal from '../../src/components/ui/SuccessModal';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ resetToken: string }>();
  const resetToken = params.resetToken || '';
  const router = useRouter();
  const { t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordInput) => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      logger.info('[ResetPasswordScreen] Attempting password reset with secure token...');
      const response = await authService.resetPassword({
        resetToken,
        password: data.password,
      });
      logger.info(`[ResetPasswordScreen] Password reset successful: ${response.message}`);
      setShowSuccessModal(true);
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      if (errorMsg.includes('reuse') || errorMsg.includes('last 3 passwords')) {
        setErrorMessage('You are entering an old password. Please enter a different new password.');
      } else if (errorMsg.includes('expired') || errorMsg.includes('invalid') || errorMsg.includes('Invalid')) {
        setErrorMessage('Your reset link has expired. Please go back and request a new password reset.');
      } else {
        setErrorMessage(errorMsg);
      }
      logger.info('[ResetPasswordScreen] Password reset failed', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <ScreenWrapper scrollable={true} useSafeArea={true}>
        <View style={styles.page}>
          {/* Back Button Arrow */}
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.7}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color="#000000" />
          </TouchableOpacity>

          {/* Header Block */}
          <View style={styles.headerContainer}>
            <Text style={styles.screenTitle}>Reset Password</Text>
            <Text style={styles.screenSubtitle}>
              Set the new password for your account so you can login and access all the features.
            </Text>
          </View>

          <View style={styles.formContainer}>
            {errorMessage && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* New Password input */}
            <Text style={styles.inputLabel}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <View
                    style={[
                      styles.textInputContainer,
                      errors.password ? styles.textInputError : null,
                    ]}
                  >
                    <TextInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholder="***********"
                      placeholderTextColor="#A3A3A3"
                      secureTextEntry={!isPasswordVisible}
                      style={styles.textInput}
                      autoCapitalize="none"
                      autoComplete="password-new"
                    />
                    <TouchableOpacity
                      onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                      activeOpacity={0.7}
                      style={styles.eyeIcon}
                    >
                      {isPasswordVisible ? (
                        <EyeOff size={20} color="#A3A3A3" />
                      ) : (
                        <Eye size={20} color="#A3A3A3" />
                      )}
                    </TouchableOpacity>
                  </View>
                  {errors.password ? (
                    <Text style={styles.errorLabel}>
                      {errors.password.message}
                    </Text>
                  ) : null}
                </View>
              )}
            />

            {/* Confirm Password input */}
            <Text style={styles.inputLabel}>Confirm Password</Text>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <View
                    style={[
                      styles.textInputContainer,
                      errors.confirmPassword ? styles.textInputError : null,
                    ]}
                  >
                    <TextInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholder="***********"
                      placeholderTextColor="#A3A3A3"
                      secureTextEntry={!isConfirmPasswordVisible}
                      style={styles.textInput}
                      autoCapitalize="none"
                      autoComplete="password-new"
                    />
                    <TouchableOpacity
                      onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                      activeOpacity={0.7}
                      style={styles.eyeIcon}
                    >
                      {isConfirmPasswordVisible ? (
                        <EyeOff size={20} color="#A3A3A3" />
                      ) : (
                        <Eye size={20} color="#A3A3A3" />
                      )}
                    </TouchableOpacity>
                  </View>
                  {errors.confirmPassword ? (
                    <Text style={styles.errorLabel}>
                      {errors.confirmPassword.message}
                    </Text>
                  ) : null}
                </View>
              )}
            />

            {/* Submit Action Button */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
              activeOpacity={0.85}
              style={styles.submitButton}
            >
              <Text style={styles.submitButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScreenWrapper>

      {/* Success Modal */}
      <SuccessModal
        visible={showSuccessModal}
        title="Password Updated!"
        message="Your password has been successfully reset. You can now login and access all features."
        buttonText="Sign In"
        onButtonPress={() => {
          setShowSuccessModal(false);
          router.replace('/(auth)/login');
        }}
      />

      {/* Global Loading Overlay */}
      {isLoading && (
        <View style={[StyleSheet.absoluteFill, {
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          elevation: 9999,
        }]}>
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 24,
            alignItems: 'center',
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 8,
          }}>
            <ActivityIndicator size="large" color="#000000" />
            <Text style={{
              marginTop: 16,
              fontFamily: 'Inter_500Medium',
              fontSize: 14,
              color: '#000000',
            }}>
              Please wait...
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerContainer: {
    marginBottom: 32,
    width: '100%',
  },
  screenTitle: {
    fontFamily: 'Inter_600Medium',
    fontSize: 32,
    color: '#000000',
    letterSpacing: -1,
    marginBottom: 10,
  },
  screenSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#8E8E93',
    lineHeight: 22,
  },
  formContainer: {
    width: '100%',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    width: '100%',
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  inputLabel: {
    fontFamily: 'Inter_600Medium',
    fontSize: 15,
    color: '#000000',
    marginBottom: 8,
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    height: 52,
    paddingHorizontal: 16,
    width: '100%',
    marginBottom: 24,
  },
  textInputError: {
    borderColor: '#EF4444',
  },
  textInput: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#000000',
    height: '100%',
  },
  eyeIcon: {
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#EF4444',
    marginTop: -18,
    marginBottom: 16,
  },
  submitButton: {
    height: 52,
    borderRadius: 40,
    backgroundColor: '#181A1A',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 16,
  },
  submitButtonText: {
    fontFamily: 'Inter_600Medium',
    fontSize: 16,
    color: '#FFFFFF',
  },
});
