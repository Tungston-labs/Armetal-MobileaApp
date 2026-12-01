import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from './styles';

const AuthInput = ({ label, secure = false, ...inputProps }) => {
  const [show, setShow] = useState(false);

  return (
    <>
      <Text style={styles.label}>{label}</Text>

      {secure ? (
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, styles.passwordInput]}
            placeholderTextColor="#9A9A9A"
            secureTextEntry={!show}
            autoCapitalize="none"
            {...inputProps}
          />
          <TouchableOpacity onPress={() => setShow(!show)} style={styles.eyeIcon}>
            <Ionicons
              name={show ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color="#9A9A9A"
            />
          </TouchableOpacity>
        </View>
      ) : (
        <TextInput
          style={styles.input}
          placeholderTextColor="#9A9A9A"
          autoCapitalize="none"
          {...inputProps}
        />
      )}
    </>
  );
};

export default AuthInput;