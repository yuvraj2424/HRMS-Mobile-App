import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MT from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';

const MenuOption = ({ icon: Icon, title, subtitle, onPress, showChevron = true, color = '#374151' }) => (
  <TouchableOpacity style={styles.menuOption} onPress={onPress}>
    <View style={[styles.menuIcon, { backgroundColor: color + '15' }]}>
      <Icon size={20} color={color} />
    </View>
    <View style={styles.menuContent}>
      <Text style={styles.menuTitle}>{title}</Text>
      {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
    </View>
    {showChevron && <MT name={"arrow-right"} size={20} color="#9CA3AF" />}
  </TouchableOpacity>
);

export default MenuOption;
