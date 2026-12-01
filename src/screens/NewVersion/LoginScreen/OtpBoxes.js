import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableWithoutFeedback } from 'react-native';
import styles from './styles';

const OtpBoxes = ({ label = 'OTP', value, onChange, length = 6 }) => {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (text) => {
    onChange(text.replace(/[^0-9]/g, '').slice(0, length));
  };

  return (
    <>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableWithoutFeedback onPress={() => inputRef.current?.focus()}>
        <View style={styles.otpRow}>
          {Array.from({ length }).map((_, i) => {
            const isActive = focused && i === Math.min(value.length, length - 1);
            return (
              <View
                key={i}
                style={[styles.otpBox, isActive && styles.otpBoxActive]}
              >
                <Text style={styles.otpDigit}>{value[i] || ''}</Text>
              </View>
            );
          })}

          {/* Hidden input that actually receives the typing */}
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            keyboardType="number-pad"
            maxLength={length}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            caretHidden
            style={styles.otpHiddenInput}
          />
        </View>
      </TouchableWithoutFeedback>
    </>
  );
};

export default OtpBoxes;