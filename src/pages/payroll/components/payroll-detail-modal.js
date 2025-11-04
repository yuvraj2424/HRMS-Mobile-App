import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';          // FileText, X
import MDI from '@react-native-vector-icons/material-design-icons'; // Download
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles';
import moment from 'moment';

const PayrollDetailsModal = ({ visible, onClose, payrollData }) => {
  if (!visible || !payrollData) return null;
  console.log("payrollDataL:",payrollData)

  return (
    <View style={styles.fullScreenModal}>
      <SafeAreaView style={styles.fullScreenContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <MDI name={"chevron-left"} size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Payroll Details</Text>
          <TouchableOpacity style={styles.shareButton}>
            <MDI name="download" size={20} color="#6366F1" />
          </TouchableOpacity>
        </View>

        {/* Scrollable Content */}
        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Header Summary */}
          <View style={styles.detailsHeader}>
            <View style={styles.salaryContainer}>
              <Text style={styles.salaryLabel}>Net Salary</Text>
              <Text style={styles.salaryAmount}>₹{payrollData.net_salary}</Text>
              {/* <Text style={styles.salaryPeriod}>{payrollData.period}</Text> */}
            </View>
            <View style={styles.statusContainer}>
              <View style={[styles.statusBadge, styles.processedBadge]}>
                <Text style={styles.statusText}>Processed</Text>
              </View>
              <Text style={styles.processedDate}>Processed on {moment(payrollData.processed_at).format("DD/MM/YYYY")}</Text>
            </View>
          </View>

          {/* Employee Information */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Employee Information</Text>
            {[
              { label: 'Employee Name', value: payrollData?.first_name+ " " + payrollData?.last_name },
              { label: 'Employee ID', value: payrollData?.employee_id },
              { label: 'Department', value: payrollData?.department },
              { label: 'Designation', value: payrollData?.designation },
              { label: 'Bank Account', value: payrollData?.bank_account },
              { label: 'PAN Number', value: payrollData?.pan_number },
            ].map((item, idx) => (
              <View key={idx} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
            ))}
          </View>

          {/* Earnings Breakdown */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Earnings</Text>
            {[
              { label: 'Basic Salary', value: payrollData?.basic_salary },
              { label: 'House Rent Allowance (HRA)', value: payrollData?.hra },
              { label: 'Special Allowance', value: payrollData?.special_allowance },
              { label: 'Medical Allowance', value: payrollData?.medical_allowance},
              { label: 'Transport Allowance', value: payrollData?.transport_allowance },
            ].map((item, idx) => (
              <View key={idx} style={styles.breakdownItem}>
                <Text style={styles.breakdownLabel}>{item.label}</Text>
                <Text style={styles.breakdownValue}>₹{item.value}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Gross Earnings</Text>
              <Text style={styles.totalValue}>₹{payrollData?.gross_salary}</Text>
            </View>
          </View>

          {/* Deductions Breakdown */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Deductions</Text>
            {[
              { label: 'Provident Fund (PF)', value: payrollData?.pf_deduction },
              { label: 'Professional Tax', value: payrollData?.professional_tax },
              { label: 'Income Tax (TDS)', value: payrollData?.income_tax },
            ].map((item, idx) => (
              <View key={idx} style={styles.breakdownItem}>
                <Text style={styles.breakdownLabel}>{item.label}</Text>
                <Text style={[styles.breakdownValue, styles.deductionValue]}>₹{item.value}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Deductions</Text>
              <Text style={[styles.totalValue, styles.deductionValue]}>₹{payrollData?.total_deductions}</Text>
            </View>
          </View>

          {/* Net Pay Summary */}
          <View style={styles.detailsSection}>
            <View style={styles.netPayContainer}>
              <View style={styles.netPayRow}>
                <Text style={styles.netPayLabel}>Gross Earnings</Text>
                <Text style={styles.netPayValue}>₹{payrollData?.gross_salary}</Text>
              </View>
              <View style={styles.netPayRow}>
                <Text style={styles.netPayLabel}>Total Deductions</Text>
                <Text style={[styles.netPayValue, styles.deductionValue]}>- ₹{payrollData?.total_deductions}</Text>
              </View>
              <View style={styles.netPayDivider} />
              <View style={styles.netPayRow}>
                <Text style={styles.finalNetLabel}>Net Pay</Text>
                <Text style={styles.finalNetValue}>₹{payrollData?.net_salary}</Text>
              </View>
            </View>
          </View>

          {/* Attendance Summary */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Attendance Summary</Text>
            <View style={styles.attendanceGrid}>
              {[
                { value: payrollData?.working_days, label: 'Working Days' },
                { value: payrollData?.present_days, label: 'Present Days' },
                { value: payrollData?.absent_days, label: 'Absent Days' },
                // { value: '0', label: 'Holidays' },
              ].map((item, idx) => (
                <View key={idx} style={styles.attendanceItem}>
                  <Text style={styles.attendanceValue}>{item.value}</Text>
                  <Text style={styles.attendanceLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsSection}>
            <TouchableOpacity style={styles.primaryActionButton}>
              <MDI name="download" size={18} color="#FFFFFF" />
              <Text style={styles.primaryActionText}>Download PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryActionButton}>
              <MDI name={"email"} size={18} color="#6366F1" />
              <Text style={styles.secondaryActionText}>Email Payslip</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default PayrollDetailsModal;
