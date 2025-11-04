import React, { useState } from 'react';
import { View, Text, ScrollView, StatusBar, Alert, TouchableOpacity } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import { useAuth } from '../../contexts/AuthContext';
import styles from './styles';
import ProfileHeader from "./components/profile-header";
import InfoItem from './components/info-item';
import MenuOption from './components/more-option';
import StatsCard from './components/stats-card';
import ChangePasswordModal from './components/change-password-modal';
import NotificationModal from './components/notification-modal';
import PrivacyPolicyModal from './components/privacy-policy';
import HelpSupportModal from './components/help-support-modal';
import { SafeAreaView } from 'react-native-safe-area-context';
import MenuIcon from '../../components/menu-icon';

export default function Profile({ router }) {
  const { user, logout } = useAuth();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showHelpSupport, setShowHelpSupport] = useState(false);

  // console.log("user: ",user)

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
         <MenuIcon/>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.section}>
          <ProfileHeader />
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Stats</Text>
          <View style={styles.statsGrid}>
            <StatsCard label="Years at Company" value="3.5" color="#2563EB" />
            <StatsCard label="Leave Balance" value="12" color="#059669" />
            <StatsCard label="Pending Claims" value="3" color="#EA580C" />
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.infoContainer}>
            <InfoItem icon={() => <FA6 name="envelope" size={20} color="#2563EB" />} label="Email" value={user?.email} />
            <InfoItem icon={() => <MDI name="phone" size={20} color="#059669" />} label="Phone" value={user?.phone || 'Not provided'} />
            <InfoItem icon={() => <MDI name={"location-enter"} size={20} color="#7C3AED" />} label="Address" value={user?.address || 'Not provided'} />
            <InfoItem icon={() => <FA6 name="calendar-days" size={20} color="#EA580C" />} label="Date of Joining" value={user?.date_of_joining ? new Date(user.date_of_joining).toLocaleDateString() : 'Not provided'} />
          </View>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <MenuOption icon={() => <MDI name="lock" size={20} color="#2563EB" />} title="Change Password" subtitle="Update your account password" onPress={() => setShowChangePassword(true)} />
          <MenuOption icon={() => <FA6 name="bell" size={20} color="#059669" />} title="Notifications" subtitle="Manage your notification preferences" onPress={() => setShowNotifications(true)} />
          <MenuOption icon={() => <MDI name="shield" size={20} color="#7C3AED" />} title="Privacy Policy" subtitle="Control your privacy settings" onPress={() => setShowPrivacyPolicy(true)} />
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          <MenuOption icon={() => <FA6 name={"circle-question"} size={20} color="#F59E0B" />} title="Help & Support" subtitle="Get help and contact support" onPress={() => setShowHelpSupport(true)} />
          {/* <MenuOption icon={() => <MDI name="cog" size={20} color="#8B5CF6" />} title="App Settings" subtitle="Customize app preferences" onPress={() => console.log('App Settings')} /> */}
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <MenuOption icon={() => <MDI name="logout" size={20} color="#DC2626" />} title="Logout" subtitle="Sign out of your account" showChevron={false} onPress={handleLogout} />
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>HRMS Mobile App v1.0.0</Text>
          <Text style={styles.companyInfo}>© 2024 Unipolar Tech</Text>
        </View>
      </ScrollView>

      {/* Modals */}
      <ChangePasswordModal visible={showChangePassword} onClose={() => setShowChangePassword(false)} />
      <NotificationModal visible={showNotifications} onClose={() => setShowNotifications(false)} />
      <PrivacyPolicyModal visible={showPrivacyPolicy} onClose={() => setShowPrivacyPolicy(false)} />
      <HelpSupportModal visible={showHelpSupport} onClose={() => setShowHelpSupport(false)} />
    </SafeAreaView>
  );
}
