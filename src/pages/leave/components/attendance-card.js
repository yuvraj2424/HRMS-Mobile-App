import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import styles from '../styles';

const AttendanceCard = ({ date, checkIn, checkOut, status, totalHours }) => {
  return (
    <View style={styles.attendanceCard}>
      {/* Header */}
      <View style={styles.attendanceHeader}>
        <Text style={styles.attendanceDate}>{date}</Text>

        <View
          style={[
            styles.statusIndicator,
            status === 'Present'
              ? styles.presentStatus
              : status === 'Absent'
              ? styles.absentStatus
              : styles.halfDayStatus,
          ]}
        >
          {status === 'Present' ? (
            <FontAwesome6 name="circle-check" size={12} color="#059669" />
          ) : status === 'Absent' ? (
            <FontAwesome6 name="circle-xmark" size={12} color="#DC2626" />
          ) : (
            <FontAwesome6 name="triangle-exclamation" size={12} color="#F59E0B" />
          )}

          <Text
            style={[
              styles.statusText,
              status === 'Present'
                ? styles.presentText
                : status === 'Absent'
                ? styles.absentText
                : styles.halfDayText,
            ]}
          >
            {status}
          </Text>
        </View>
      </View>

      {/* Attendance Details */}
      <View style={styles.attendanceDetails}>
        <View style={styles.attendanceTime}>
          <Text style={styles.timeLabel}>Check-in</Text>
          <Text style={styles.timeValue}>{checkIn || '--:--'}</Text>
        </View>

        <View style={styles.attendanceTime}>
          <Text style={styles.timeLabel}>Check-out</Text>
          <Text style={styles.timeValue}>{checkOut || '--:--'}</Text>
        </View>

        <View style={styles.attendanceTime}>
          <Text style={styles.timeLabel}>Total</Text>
          <Text style={styles.timeValue}>{totalHours || '--:--'}</Text>
        </View>
      </View>
    </View>
  );
};

export default AttendanceCard;
