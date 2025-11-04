import React from 'react';
import { View, Text } from 'react-native';
import {FontAwesome6} from '@react-native-vector-icons/fontawesome6';
import MaterialIcons from '@react-native-vector-icons/material-design-icons';
import EvilIcons from '@react-native-vector-icons/evil-icons';
import styles from '../styles';

const AttendanceCard = ({ date, checkIn, checkOut, status, totalHours, location }) => {
  return (
    <View style={styles.attendanceCard}>
      {/* Header */}
      <View style={styles.attendanceHeader}>
        <View style={styles.dateSection}>
          <Text style={styles.attendanceDate}>{date}</Text>
          <Text style={styles.attendanceLocation}>
            <EvilIcons name="location" size={16} color="#64748B" /> {location}
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            status === 'Present'
              ? styles.presentBadge
              : status === 'Absent'
              ? styles.absentBadge
              : status === 'Half Day'
              ? styles.halfDayBadge
              : styles.lateBadge,
          ]}
        >
          {status === 'Present' ? (
            <FontAwesome6 name="circle-check" size={16} color="#10B981" />
          ) : status === 'Absent' ? (
            <FontAwesome6 name="circle-xmark" size={16} color="#EF4444" />
          ) : status === 'Half Day' ? (
            <MaterialIcons name="warning" size={16} color="#F59E0B" />
          ) : (
            <FontAwesome6 name="clock" size={16} color="#6366F1" />
          )}

          <Text
            style={[
              styles.statusText,
              status === 'Present'
                ? styles.presentText
                : status === 'Absent'
                ? styles.absentText
                : status === 'Half Day'
                ? styles.halfDayText
                : styles.lateText,
            ]}
          >
            {status}
          </Text>
        </View>
      </View>

      {/* Times */}
      <View style={styles.timeGrid}>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>Check-in</Text>
          <Text style={styles.timeValue}>{checkIn || '--:--'}</Text>
        </View>

        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>Check-out</Text>
          <Text style={styles.timeValue}>{checkOut || '--:--'}</Text>
        </View>

        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>Total Hours</Text>
          <Text style={[styles.timeValue, styles.totalHours]}>
            {totalHours || '--:--'}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default AttendanceCard;
