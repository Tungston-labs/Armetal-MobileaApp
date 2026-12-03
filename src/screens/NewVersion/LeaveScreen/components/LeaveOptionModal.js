import React from 'react';
import { FlatList, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from './LeaveOptionModal.styles';

const LeaveOptionModal = ({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}
  >
    <TouchableOpacity
      style={styles.overlay}
      activeOpacity={1}
      onPress={onClose}
    >
      <View style={styles.sheet}>
        <Text style={styles.title}>{title}</Text>
        <FlatList
          data={options}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => {
            const active = item.value === selectedValue;
            return (
              <TouchableOpacity
                style={styles.itemRow}
                onPress={() => {
                  onSelect(item.value);
                  onClose();
                }}
              >
                <Text style={[styles.itemText, active && styles.itemTextActive]}>
                  {item.label}
                </Text>
                {active && (
                  <Ionicons name="checkmark" size={18} color="#3250B5" />
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </TouchableOpacity>
  </Modal>
);

export default LeaveOptionModal;
