import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6'; // for Plus / DollarSign / CheckCircle / Clock / FileText
import MDI from '@react-native-vector-icons/material-design-icons'; 

export default function ProfileContainer({ user }) {
  return (
    <View style={styles.container}>
      {/* Profile Image */}
      {/* <View style={styles.avatarWrapper}>
        <Image
          source={{
            uri: 'https://i.pravatar.cc/150?img=47', // Placeholder image
          }}
          style={styles.avatar}
        />
      </View> */}

      {/* Name and Email */}
      <Text style={styles.name}>
        {user.first_name} {user.last_name}
      </Text>
      <Text style={styles.email}>{user.email}</Text>

      {/* Employee Details */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <FA6 name="id-card" size={16} color="#fff" style={styles.icon} />
          <Text style={styles.detailText}>ID: {user.employee_id}</Text>
        </View>
        <View style={styles.detailRow}>
          <MDI name="office-building" size={16} color="#fff" style={styles.icon} />
          <Text style={styles.detailText}>Dept: {user.department}</Text>
        </View>
        <View style={styles.detailRow}>
          <MDI name="briefcase-outline" size={16} color="#fff" style={styles.icon} />
          <Text style={styles.detailText}>{user.designation}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#4c6ef5',
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 20,
  },
  avatarWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#fff',
    overflow: 'hidden',
    marginBottom: 12,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    color: '#e0e0e0',
    marginBottom: 14,
  },
  detailsContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    marginRight: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#fff',
  },
});
