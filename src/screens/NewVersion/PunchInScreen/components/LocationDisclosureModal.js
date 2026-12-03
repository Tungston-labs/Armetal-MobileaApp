import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from './LocationDisclosureModal.styles';

const LocationDisclosureModal = ({ visible, onAgree, onCancel }) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onCancel}
  >
    <View style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.iconBadge}>
          <Ionicons name="location-outline" size={28} color="#2D4BA8" />
        </View>

        <Text style={styles.title}>Background Location Access</Text>

        <Text style={styles.description}>
          Location will be tracked about every 15 minutes during active work
          sessions for attendance verification.
        </Text>

        <View style={styles.notePill}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color="#2D4BA8"
            style={styles.noteIcon}
          />
          <Text style={styles.noteText}>
            Tracking runs only while punched in
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.agreeButton}
          onPress={onAgree}
        >
          <Text style={styles.agreeText}>Agree & Continue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.75}
          style={styles.cancelButton}
          onPress={onCancel}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default LocationDisclosureModal;
