import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';
import ApiService from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';

const ChangePasswordModal = ({ visible, onClose }) => {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const response = await ApiService.changePassword(currentPassword, newPassword);
      if (response.success) {
        Alert.alert('Success', 'Password changed successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        onClose();
      } else {
        Alert.alert('Error', response.message || 'Failed to change password');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <View style={styles.fullScreenModal}>
      <SafeAreaView style={styles.fullScreenContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <MDI name="chevron-left" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Change Password</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Info */}
          <View style={styles.passwordStrengthInfo}>
            <MDI name="shield" size={20} color="#6366F1" />
            <Text style={styles.passwordInfoText}>
              Password must be at least 6 characters long and contain a mix of letters and numbers
            </Text>
          </View>

          {/* Current Password */}
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Current Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter current password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showCurrentPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                <FA6 name={showCurrentPassword ? 'eye-slash' : 'eye'} size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* New Password */}
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>New Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter new password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                <FA6 name={showNewPassword ? 'eye-slash' : 'eye'} size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Confirm New Password</Text>
            <View style={styles.passwordInputContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <FA6 name={showConfirmPassword ? 'eye-slash' : 'eye'} size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Tips */}
          <View style={styles.passwordTips}>
            <Text style={styles.tipsTitle}>Password Tips:</Text>
            <Text style={styles.tipItem}>• Use a mix of uppercase and lowercase letters</Text>
            <Text style={styles.tipItem}>• Include numbers and special characters</Text>
            <Text style={styles.tipItem}>• Avoid using personal information</Text>
            <Text style={styles.tipItem}>• Make it at least 8 characters long</Text>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
            onPress={handleChangePassword}
            disabled={isLoading}
          >
            <FA6 name="floppy-disk" size={18} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>
              {isLoading ? 'Changing Password...' : 'Change Password'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default ChangePasswordModal;
