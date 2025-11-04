import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';

import FA6 from '@react-native-vector-icons/fontawesome6'; // for Plus / DollarSign / CheckCircle / Clock / FileText
import MDI from '@react-native-vector-icons/material-design-icons';
import { COLORS } from '../utility/constants';
import { useAuth } from '../contexts/AuthContext';

const DrawerItems = [
  { label: 'Dashboard', icon: <MDI name="home-variant" size={20} color="#333" /> },
  { label: 'Attendance', icon: <MDI name="calendar-check" size={22} color="#333" /> },
  { label: 'Leave', icon: <FA6 name="calendar-days" size={20} color="#333" /> },
  { label: 'Payroll', icon: <FA6 name="money-bill-1" size={20} color="#333" /> },
  { label: 'Reimbursement', icon: <MDI name="receipt-text" size={20} color="#333" /> },
  { label: 'Profile', icon: <MDI name="account-circle-outline" size={22} color="#333" /> },
];

export default function CustomDrawerContent(props) {
  const { state, navigation } = props;
  const activeRoute = state.routeNames[state.index];
  const { user, logout } = useAuth();

  const onLogOut = useCallback(() => {
    Alert.alert("LogOut", "Are you sure you want to logout?", [
      {
        text: "Yes",
        onPress: () => logout()
      },
      {
        text: "No",
        onPress: () => console.log("cancle")
      }
    ])
  }, [logout])

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      {/* 🔹 Profile Section */}
      <View style={styles.profileContainer}>
        <View style={styles.profileImage}>
          <FA6 name="user" size={40} color="#FFFFFF" />
        </View>

        <Text style={styles.profileName}>{user?.first_name} {user?.last_name}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>
      </View>

      <View style={styles.menuContainer}>
        {DrawerItems.map((item, index) => {
          const isActive = activeRoute === item.label;
          return (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, isActive && styles.activeMenuItem]}
              onPress={() => navigation.navigate(item.label)}
            >
              <View style={[styles.iconContainer, isActive && styles.activeIcon]}>
                {React.cloneElement(item.icon, { color: isActive ? '#fff' : '#333' })}
              </View>
              <Text style={[styles.menuText, isActive && styles.activeMenuText]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogOut}>
          <MDI name="logout" size={18} color="#d9534f" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  profileContainer: {
    paddingVertical: 30,
    paddingHorizontal: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    borderRadius: 20,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems:'center'
  },
  profileName: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  profileEmail: {
    fontSize: 12,
    color: '#e0e0e0',
  },
  menuContainer: {
    flex: 1,
    paddingTop: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginHorizontal: 10,
    marginBottom: 5,
  },
  activeMenuItem: {
    backgroundColor: COLORS.primary,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activeIcon: {
    backgroundColor: COLORS.primary,
  },
  menuText: {
    fontSize: 15,
    color: '#333',
  },
  activeMenuText: {
    color: '#fff',
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderColor: '#eee',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoutText: {
    color: '#d9534f',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 10,
  },
});
