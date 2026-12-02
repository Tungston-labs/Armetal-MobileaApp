import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import styles from './AddTaskModal.styles';

/**
 * Props
 *  visible, onClose
 *  dateLabel: text shown under the heading, e.g. "October 20, Tuesday"
 *  initialTask: { project, title, description, hours } when editing, otherwise null
 *  onSave({ project, task, description, hours })
 */
const AddTaskModal = ({ visible, onClose, onSave, dateLabel, initialTask = null }) => {
  const [project, setProject] = useState('');
  const [task, setTask] = useState('');
  const [description, setDescription] = useState('');
  const [hours, setHours] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setProject(initialTask?.project || '');
      setTask(initialTask?.title || '');
      setDescription(initialTask?.description || '');
      setHours(initialTask?.hours != null ? String(initialTask.hours) : '');
      setErrors({});
      setSaving(false);

      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const cardStyle = {
    opacity: anim,
    transform: [
      { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
      { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
    ],
  };

  const clearError = (key) => errors[key] && setErrors((e) => ({ ...e, [key]: undefined }));

  // keep digits and one decimal point only
  const onHoursChange = (v) => {
    const clean = v.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    setHours(clean);
    clearError('hours');
  };

  const handleSave = () => {
    if (saving) return; // blocks double taps

    const next = {};
    if (!project.trim()) next.project = 'Please enter the project name.';
    if (!task.trim()) next.task = 'Please enter a task.';
    const h = parseFloat(hours);
    if (!hours || isNaN(h) || h <= 0) next.hours = 'Enter the hours taken.';
    else if (h > 24) next.hours = 'Hours cannot be more than 24.';

    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setSaving(true);
    onSave({
      project: project.trim(),
      task: task.trim(),
      description: description.trim(),
      hours: h,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <Animated.View style={[styles.card, cardStyle]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.iconBadge}>
                <Ionicons name="clipboard-outline" size={18} color="#F16611" />
              </View>
              <View>
                <Text style={styles.heading}>{initialTask ? 'Edit Task' : 'Add Task'}</Text>
                {!!dateLabel && <Text style={styles.subHeading}>{dateLabel}</Text>}
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={22} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
          >
            {/* Project */}
            <Text style={styles.label}>Project</Text>
            <TextInput
              style={[styles.input, !!errors.project && styles.fieldError]}
              placeholder="Project name"
              placeholderTextColor="#999"
              value={project}
              onChangeText={(v) => {
                setProject(v);
                clearError('project');
              }}
            />
            {!!errors.project && <Text style={styles.error}>{errors.project}</Text>}

            {/* Task */}
            <Text style={styles.label}>Task</Text>
            <TextInput
              style={[styles.input, !!errors.task && styles.fieldError]}
              placeholder="What did you work on?"
              placeholderTextColor="#999"
              value={task}
              onChangeText={(t) => {
                setTask(t);
                clearError('task');
              }}
            />
            {!!errors.task && <Text style={styles.error}>{errors.task}</Text>}

            {/* Description */}
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Add details..."
              placeholderTextColor="#999"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />

            {/* Time taken */}
            <Text style={styles.label}>Time taken (hours)</Text>
            <View style={[styles.field, !!errors.hours && styles.fieldError]}>
              <Ionicons name="time-outline" size={18} color="#F16611" />
              <TextInput
                style={styles.hoursInput}
                placeholder="e.g. 2.5"
                placeholderTextColor="#999"
                keyboardType="decimal-pad"
                value={hours}
                onChangeText={onHoursChange}
                maxLength={5}
              />
              <Text style={styles.unit}>hrs</Text>
            </View>
            {!!errors.hours && <Text style={styles.error}>{errors.hours}</Text>}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={[styles.btn, styles.cancelBtn]} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.saveBtn]} onPress={handleSave}>
              <Text style={styles.saveText}>{initialTask ? 'Update' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default AddTaskModal;