import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';          // CheckCircle, XCircle, Clock, Eye
import MDI from '@react-native-vector-icons/material-design-icons'; // optional if needed
import styles from '../styles';

const ReimbursementCard = ({ item, onViewDetails }) => (
  <View style={styles.reimbursementCard}>
    {/* Header */}
    <View style={styles.cardHeader}>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>
          {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
        </Text>
        <Text style={styles.cardAmount}>₹{item.amount}</Text>
      </View>

      {/* Status Badge */}
      <View
        style={[
          styles.statusBadge,
          item.status === 'approved'
            ? styles.approvedBadge
            : item.status === 'rejected'
            ? styles.rejectedBadge
            : item.status === 'paid'
            ? styles.paidBadge
            : styles.pendingBadge,
        ]}
      >
        {item.status === 'approved' ? (
          <MDI name="check-circle" size={14} color="#10B981" />
        ) : item.status === 'rejected' ? (
          <FA6 name="circle-xmark" size={14} color="#EF4444" />
        ) : item.status === 'paid' ? (
          <MDI name="check-circle" size={14} color="#059669" />
        ) : (
          <FA6 name="clock" size={14} color="#F59E0B" />
        )}

        <Text
          style={[
            styles.statusText,
            item.status === 'approved'
              ? styles.approvedText
              : item.status === 'rejected'
              ? styles.rejectedText
              : item.status === 'paid'
              ? styles.paidText
              : styles.pendingText,
          ]}
        >
          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
        </Text>
      </View>
    </View>

    {/* Description */}
    <Text style={styles.cardDescription}>{item.description}</Text>

    {/* Footer */}
    <View style={styles.cardFooter}>
      <Text style={styles.cardDate}>
        {new Date(item.date_incurred).toLocaleDateString()}
      </Text>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => onViewDetails(item)}
        >
          <FA6 name="eye" size={14} color="#2563EB" />
          <Text style={styles.viewButtonText}>View</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

export default ReimbursementCard;
