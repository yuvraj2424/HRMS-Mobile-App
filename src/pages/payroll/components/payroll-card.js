import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';          // Eye / X / Send
import MDI from '@react-native-vector-icons/material-design-icons'; // Calendar / Download / Other
import styles from '../styles';

const PayrollCard = ({ title, amount, period, status, type = 'default', onViewDetails }) => (
  <View style={[styles.payrollCard, type === 'current' && styles.currentPayrollCard]}>
    {/* Header */}
    <View style={styles.payrollHeader}>
      <View>
        <Text style={[styles.payrollTitle, type === 'current' && styles.currentPayrollTitle]}>
          {title}
        </Text>
        <Text style={styles.payrollPeriod}>{period}</Text>
      </View>

      {status && (
        <View
          style={[
            styles.statusBadge,
            status === 'processed' ? styles.processedBadge : styles.pendingBadge,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              status === 'processed' ? styles.processedText : styles.pendingText,
            ]}
          >
             {status.charAt(0).toUpperCase() + status.slice(1)}
          </Text>
        </View>
      )}
    </View>

    {/* Amount */}
    <Text style={[styles.payrollAmount, type === 'current' && styles.currentPayrollAmount]}>
      {amount}
    </Text>

    {/* Actions */}
    <View style={styles.payrollActions}>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => onViewDetails({ title, amount, period, status })}
      >
        <FA6 name="eye" size={16} color="#2563EB" />
        <Text style={styles.actionButtonText}>View Details</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionButton}>
        <MDI name="calendar" size={16} color="#059669" />
        <Text style={styles.actionButtonText}>Download PDF</Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default PayrollCard;
