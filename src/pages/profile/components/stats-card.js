import React from 'react';
import { View, Text } from 'react-native';
import styles from '../styles';

const StatsCard = ({ label, value, color }) => (
  <View style={styles.statsCard}>
    <Text style={[styles.statsValue, { color }]}>{value}</Text>
    <Text style={styles.statsLabel}>{label}</Text>
  </View>
);

export default StatsCard;
