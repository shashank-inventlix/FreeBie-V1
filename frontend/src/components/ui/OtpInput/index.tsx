import React, { useRef, useState, useEffect } from 'react';
import { View, TextInput, StyleSheet, NativeSyntheticEvent, TextInputKeyPressEventData } from 'react-native';

interface OtpInputProps {
  value: string;
  onChange: (val: string) => void;
  length?: number;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value = '',
  onChange,
  length = 6,
}) => {
  const [otpArray, setOtpArray] = useState<string[]>(Array(length).fill(''));
  const inputRefs = useRef<TextInput[]>([]);

  // Keep internal array aligned to external values
  useEffect(() => {
    const values = value.split('');
    const newOtpArray = Array(length).fill('');
    for (let i = 0; i < length; i++) {
      newOtpArray[i] = values[i] || '';
    }
    setOtpArray(newOtpArray);
  }, [value, length]);

  const handleChangeText = (text: string, index: number) => {
    // Only accept numeric entries
    const sanitizedText = text.replace(/[^0-9]/g, '');
    const newOtpArray = [...otpArray];
    newOtpArray[index] = sanitizedText;

    setOtpArray(newOtpArray);
    const combinedValue = newOtpArray.join('');
    onChange(combinedValue);

    // Auto-focus next input field on single entry
    if (sanitizedText && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    // On backspace event: clear item and focus previous input box
    if (e.nativeEvent.key === 'Backspace') {
      if (!otpArray[index] && index > 0) {
        const newOtpArray = [...otpArray];
        newOtpArray[index - 1] = '';
        setOtpArray(newOtpArray);
        onChange(newOtpArray.join(''));
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <View style={styles.container}>
      {otpArray.map((digit, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            if (ref) inputRefs.current[index] = ref;
          }}
          value={digit}
          onChangeText={(text) => handleChangeText(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="number-pad"
          maxLength={1}
          selectTextOnFocus
          style={[
            styles.box,
            digit ? styles.boxFilled : styles.boxEmpty,
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 16,
  },
  box: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: '#000000',
    backgroundColor: '#FAFAFA',
  },
  boxFilled: {
    borderColor: '#000000',
    backgroundColor: '#FFFFFF',
  },
  boxEmpty: {
    borderColor: '#E5E5EA',
    backgroundColor: '#FAFAFA',
  },
});

export default OtpInput;
