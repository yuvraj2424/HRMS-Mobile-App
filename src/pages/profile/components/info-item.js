import React from 'react';
import { View, Text } from 'react-native';
import styles from '../styles';

const InfoItem = ({ icon: Icon, label, value, color = '#374151' }) => (
  <View style={styles.infoItem}>
    <View style={styles.infoIcon}>
      <Icon size={20} color={color} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

export default InfoItem;
