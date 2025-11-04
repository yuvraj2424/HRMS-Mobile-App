import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import styles from '../styles';

const LeaveBalanceCard = ({ type, available, total, color, bgColor }) => {
  return (
    <View style={[styles.balanceCard, { backgroundColor: bgColor }]}>
      {/* Icon */}
      <View style={[styles.balanceIcon, { backgroundColor: color + '20' }]}>
        <FontAwesome6 name="calendar-days" size={20} color={color} />
      </View>

      {/* Leave Type */}
      <Text style={styles.balanceType}>{type}</Text>

      {/* Available / Total */}
      <View style={styles.balanceNumbers}>
        <Text style={[styles.availableBalance, { color }]}>{available}</Text>
        <Text style={styles.totalBalance}> / {total}</Text>
      </View>

      {/* Footer Label */}
      <Text style={styles.balanceLabel}>days available</Text>
    </View>
  );
};

export default React.memo(LeaveBalanceCard, (prevProps, nextProps) => {
  return (
    prevProps.type === nextProps.type &&
    prevProps.available === nextProps.available &&
    prevProps.total === nextProps.total &&
    prevProps.color === nextProps.color &&
    prevProps.bgColor === nextProps.bgColor
  );
});