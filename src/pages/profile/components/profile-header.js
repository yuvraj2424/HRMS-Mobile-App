import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../../../contexts/AuthContext'; // adjust the path if needed
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';

const ProfileHeader = () => {
  const { user } = useAuth();
  console.log(user)

  return (
    <View style={styles.profileHeader}>
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <FA6 name="user" size={40} color="#FFFFFF" />
        </View>
      </View>

      {/* User Info */}
      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>
          {user?.first_name} {user?.last_name}
        </Text>
        <Text style={styles.profileTitle}>{user?.designation_name}</Text>
        <Text style={styles.employeeId}>{user?.employee_id}</Text>
      </View>
    </View>
  );
};

export default ProfileHeader;
