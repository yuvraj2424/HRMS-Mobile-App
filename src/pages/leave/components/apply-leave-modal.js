import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  Alert
} from 'react-native';

import FA6 from '@react-native-vector-icons/fontawesome6';          // for X / Send
import MDI from '@react-native-vector-icons/material-design-icons'; // for calendar icon
import styles from '../styles';
import ApiService from "../../../services/api"
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput } from 'react-native-paper';
import { DatePickerModal } from 'react-native-paper-dates';
import moment from 'moment';

const ApplyLeaveModal = ({ visible, onClose }) => {
  const [leaveType, setLeaveType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);

    const [fromPickerVisible, setFromPickerVisible] = useState(false);
  const [toPickerVisible, setToPickerVisible] = useState(false);

  useEffect(() => {
    if (visible) loadLeaveTypes();
  }, [visible]);

  const loadLeaveTypes = async () => {
    try {
      const response = await ApiService.getLeaveTypes();
      if (response.success) setLeaveTypes(response.data);
    } catch (err) {
      console.error('Leave types error:', err);
    }
  };

  const handleSubmit = async () => {
    if (!leaveType || !fromDate || !toDate || !reason) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await ApiService.applyLeave(leaveType, moment(fromDate).format("YYYY/MM/DD"),moment(toDate).format("YYYY/MM/DD") , reason);
  
      if (response.success) {
        Alert.alert('Success', 'Leave request submitted successfully!');
        onClose();
        setLeaveType('');
        setFromDate('');
        setToDate('');
        setReason('');
      } else {
        Alert.alert('Error', response.message || 'Failed to submit leave request');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <View style={styles.fullScreenModal}>
      <SafeAreaView style={styles.fullScreenContainer}>
        {/* Header */}
        <View style={styles.fullScreenHeader}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <MDI name={"chevron-left"} size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.fullScreenTitle}>Apply for Leave</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.fullScreenContent} showsVerticalScrollIndicator={false}>
          {/* Progress */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[
                styles.progressFill,
                {
                  width: leaveType
                    ? (fromDate && toDate
                      ? (reason ? '100%' : '66%')
                      : '33%')
                    : '0%'
                }
              ]} />
            </View>
            <Text style={styles.progressText}>
              {!leaveType ? 'Select Leave Type' :
                !fromDate || !toDate ? 'Choose Dates' :
                  !reason ? 'Add Reason' : 'Ready to Submit'}
            </Text>
          </View>

          {/* Leave Type */}
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Leave Type</Text>
            <View style={styles.leaveTypeGrid}>
              {leaveTypes.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.leaveTypeCard,
                    leaveType === type.id && styles.selectedLeaveType
                  ]}
                  onPress={() => setLeaveType(type.id)}
                >
                  <Text style={[
                    styles.leaveTypeName,
                    leaveType === type.id && styles.selectedLeaveTypeName
                  ]}>
                    {type.name}
                  </Text>
                  <Text style={[
                    styles.leaveTypeAvailable,
                    leaveType === type.id && styles.selectedLeaveTypeAvailable
                  ]}>
                    {type.available} days available
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Dates */}
          <View style={styles.formSection}>
        <Text style={styles.formLabel}>Leave Dates</Text>
        <View style={styles.dateRow}>
          {/* From Date */}
          <Button
            mode="outlined"
            onPress={() => setFromPickerVisible(true)}
            style={styles.dateInput}
          >
            {fromDate ? fromDate.toLocaleDateString() : 'Select From Date'}
          </Button>

          <DatePickerModal
            mode="single"
            visible={fromPickerVisible}
            onDismiss={() => setFromPickerVisible(false)}
            date={fromDate || new Date()}
            onConfirm={(params) => {
              setFromPickerVisible(false);
              setFromDate(params.date);
            }}
          />

          {/* To Date */}
          <Button
            mode="outlined"
            onPress={() => setToPickerVisible(true)}
            style={styles.dateInput}
          >
            {toDate ? toDate.toLocaleDateString() : 'Select To Date'}
          </Button>

          <DatePickerModal
            mode="single"
            visible={toPickerVisible}
            onDismiss={() => setToPickerVisible(false)}
            date={toDate || new Date()}
            onConfirm={(params) => {
              setToPickerVisible(false);
              setToDate(params.date);
            }}
          />
        </View>
      </View>

          {/* Reason */}
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Reason for Leave</Text>
            <TextInput
              style={[
                styles.textAreaContainer,
                reason ? styles.textAreaValue : styles.textAreaPlaceholder
              ]}
              multiline={true}
              numberOfLines={4}
              placeholder="Enter reason for your leave request..."
              placeholderTextColor="#999"
              value={reason}
              onChangeText={setReason}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[
              styles.enhancedSubmitButton,
              (!leaveType || !fromDate || !toDate || !reason || isSubmitting) && styles.submitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={!leaveType || !fromDate || !toDate || !reason || isSubmitting}
          >
            <FA6 name="paper-plane" size={18} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Submitting...' : 'Submit Leave Request'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default ApplyLeaveModal;
