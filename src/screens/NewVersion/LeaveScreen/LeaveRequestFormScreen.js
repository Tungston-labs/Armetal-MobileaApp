import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '@/src/components/ScreenHeader/ScreenHeader';
import LeaveOptionModal from './components/LeaveOptionModal';
import LeaveDateRangeRow from './components/LeaveDateRangeRow';
import useLeaveRequestForm from './hooks/useLeaveRequestForm';
import {
  formatLeaveType,
  HALF_DAY_OPTIONS,
  LEAVE_TYPES,
} from './utils/leaveHelpers';
import styles from './LeaveRequestFormScreen.styles';

const LeaveRequestFormScreen = () => {
  const insets = useSafeAreaInsets();
  const form = useLeaveRequestForm();

  const [showLeaveTypes, setShowLeaveTypes] = useState(false);
  const [sessionModalTarget, setSessionModalTarget] = useState(null);
  const [showCcField, setShowCcField] = useState(false);

  const lopDisplay = form.lopAmount
    ? `${form.lopAmount} - ${form.lopDays}`
    : String(form.lopDays ?? 0);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader title="Leave Request" />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsRow}>
          <View style={styles.statCardPending}>
            <Text style={styles.statLabel}>Pending Leaves</Text>
            <Text style={styles.statValue}>{form.pendingLeaveCount}</Text>
          </View>

          <View style={styles.statCardLop}>
            <Text style={styles.statLabel}>Loss of Pay Taken</Text>
            <Text style={styles.statValue}>{lopDisplay}</Text>
          </View>
        </View>

        <LeaveDateRangeRow
          fromDate={form.fromDate}
          toDate={form.toDate}
          fromType={form.fromType}
          toType={form.toType}
          showFromPicker={form.showFromPicker}
          showToPicker={form.showToPicker}
          onOpenFromPicker={() => form.setShowFromPicker(true)}
          onOpenToPicker={() => form.setShowToPicker(true)}
          onFromChange={form.onFromChange}
          onToChange={form.onToChange}
          onOpenSessionModal={setSessionModalTarget}
        />

        <View style={styles.fieldBlock}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Leave Type</Text>
          </View>
          <TouchableOpacity
            style={styles.inputBox}
            activeOpacity={0.8}
            onPress={() => setShowLeaveTypes(true)}
          >
            <Text
              style={[
                styles.inputValue,
                !form.selectedLeaveType && styles.placeholderText,
              ]}
            >
              {form.selectedLeaveType
                ? formatLeaveType(form.selectedLeaveType)
                : 'Select Leave type'}
            </Text>
            <Ionicons name="chevron-down" size={18} color="#1F2937" />
          </TouchableOpacity>
        </View>

        <View style={styles.fieldBlock}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>To</Text>
            <TouchableOpacity onPress={() => setShowCcField((v) => !v)}>
              <Text style={styles.ccToggleText}>
                {showCcField ? 'Hide CC' : '+ Add CC'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.inputBox}>
            <TextInput
              style={styles.inputValue}
              placeholder="Department Lead"
              placeholderTextColor="#9CA3AF"
              value={form.toEmail}
              onChangeText={form.setToEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {showCcField && (
          <View style={styles.fieldBlock}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>C.C</Text>
            </View>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.inputValue}
                placeholder="Enter Email"
                placeholderTextColor="#9CA3AF"
                value={form.ccEmail}
                onChangeText={form.setCcEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>
        )}

        <View style={styles.fieldBlock}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Reason</Text>
          </View>
          <View style={styles.reasonBox}>
            <TextInput
              style={styles.reasonInput}
              placeholder="Enter Reason"
              placeholderTextColor="#9CA3AF"
              multiline
              value={form.reason}
              onChangeText={form.setReason}
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.trashButton}
          onPress={form.clearForm}
          disabled={form.submitting}
        >
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.applyButton,
            form.submitting && styles.applyButtonDisabled,
          ]}
          onPress={form.submitLeaveRequest}
          disabled={form.submitting}
        >
          {form.submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.applyText}>Apply Leave</Text>
          )}
        </TouchableOpacity>
      </View>

      <LeaveOptionModal
        visible={showLeaveTypes}
        title="Leave Type"
        options={LEAVE_TYPES}
        selectedValue={form.selectedLeaveType}
        onSelect={form.setSelectedLeaveType}
        onClose={() => setShowLeaveTypes(false)}
      />

      <LeaveOptionModal
        visible={Boolean(sessionModalTarget)}
        title={
          sessionModalTarget === 'from'
            ? 'From Leave Session'
            : 'To Leave Session'
        }
        options={HALF_DAY_OPTIONS}
        selectedValue={
          sessionModalTarget === 'from' ? form.fromType : form.toType
        }
        onSelect={(val) => {
          if (sessionModalTarget === 'from') form.setFromType(val);
          else form.setToType(val);
        }}
        onClose={() => setSessionModalTarget(null)}
      />
    </KeyboardAvoidingView>
  );
};

export default LeaveRequestFormScreen;
