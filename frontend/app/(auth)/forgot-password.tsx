import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, TextInput, ActivityIndicator, Modal } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { forgotPasswordSchema, ForgotPasswordInput } from '../../src/modules/auth/schemas/auth.schemas';
import authService from '../../src/api/services/auth.service';
import { getErrorMessage } from '../../src/utils/errorHandler';
import { logger } from '../../src/utils/logger';

// Components
import ScreenWrapper from '../../src/components/layouts/ScreenWrapper';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      logger.info(`[ForgotPasswordScreen] Dispatching reset code to ${data.email}...`);
      const response = await authService.forgotPassword({ email: data.email });
      logger.info(`[ForgotPasswordScreen] Reset code request successful: ${response.message}`);

      router.push({ pathname: '/(auth)/verify-otp', params: { email: data.email } });
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      setErrorMessage(errorMsg);
      logger.info('[ForgotPasswordScreen] Reset code request failed', errorMsg);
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
            <Text style={styles.screenTitle}>Forgot password</Text>
            <Text style={styles.screenSubtitle}>
              Enter your email for the verification process. We will send 6 digits code to your email.
            </Text>
          </View>

          <View style={styles.formContainer}>
            {errorMessage && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Email Form Field */}
            <Text style={styles.inputLabel}>Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <View
                    style={[
                      styles.textInputContainer,
                      errors.email ? styles.textInputError : null,
                    ]}
                  >
                    <TextInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholder="Enter your email address"
                      placeholderTextColor="#A3A3A3"
                      keyboardType="email-address"
                      style={styles.textInput}
                      autoCapitalize="none"
                      autoComplete="email"
                    />
                  </View>
                  {errors.email ? (
                    <Text style={styles.errorLabel}>
                      {errors.email.message}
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
              <Text style={styles.submitButtonText}>Send Code</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScreenWrapper>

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
    marginBottom: 18,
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
    fontSize: 13,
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
    fontSize: 16,
    color: '#000000',
    marginBottom: 8,
  },
  textInputContainer: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    height: 52,
    paddingHorizontal: 16,
    width: '100%',
    marginBottom: 24,
    justifyContent: 'center',
  },
  textInputError: {
    borderColor: '#EF4444',
  },
  textInput: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#000000',
    height: '100%',
    width: '100%',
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
