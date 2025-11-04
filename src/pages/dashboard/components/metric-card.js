import { memo } from "react";
import styles from "../styles";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';

const MetricCard = memo(({ icon: Icon, label, value, change, color, bgColor }) => (
  <View style={[styles.metricCard, { backgroundColor: bgColor }]}>
    <View style={styles.metricHeader}>
      <View style={[styles.metricIcon, { backgroundColor: color + '20' }]}>
        <Icon size={20} color={color} />
      </View>
      {change && (
        <Text style={[styles.metricChange, change > 0 ? styles.positiveChange : styles.negativeChange]}>
          {change > 0 ? '+' : ''}{change}%
        </Text>
      )}
    </View>
    <Text style={styles.metricValue}>{value}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
  </View>
), (prevProps, nextProps) => {
  return prevProps.label === nextProps.label
});

export default MetricCard