import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';          // Eye, FileText, TrendingUp
import MDI from '@react-native-vector-icons/material-design-icons'; // Calendar, Download
import ApiService from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from './styles';
import PayrollCard from './components/payroll-card';
import PayrollDetailsModal from './components/payroll-detail-modal';
import SummaryItem from './components/summery-item';
import Loading from '../../components/loader';
import moment from 'moment';
import MenuIcon from '../../components/menu-icon';

// {
//     "id": 1,
//     "employee_id": "EMP-12345",
//     "month": 10,
//     "year": 2025,
//     "basic_salary": "40000.00",
//     "hra": "20000.00",
//     "special_allowance": "18000.00",
//     "medical_allowance": "2000.00",
//     "transport_allowance": "5000.00",
//     "other_allowances": "0.00",
//     "gross_salary": "85000.00",
//     "pf_deduction": "4800.00",
//     "professional_tax": "200.00",
//     "income_tax": "12500.00",
//     "other_deductions": "0.00",
//     "total_deductions": "17500.00",
//     "net_salary": "67500.00",
//     "working_days": 22,
//     "present_days": 20,
//     "absent_days": 0,
//     "overtime_hours": "0.00",
//     "status": "processed",
//     "processed_at": "2025-09-27T15:26:06.000Z",
//     "created_at": "2025-10-27T15:26:06.000Z",
//     "updated_at": "2025-10-06T16:33:03.000Z",
//     "first_name": "Sarah",
//     "last_name": "Johnson",
//     "department": "Engineering",
//     "designation": "Senior Software Engineer",
//     "pan_number": "ABCDE1234F",
//     "bank_account": "****4567"
// }

export default function Payroll() {
    const { user } = useAuth();
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedPayroll, setSelectedPayroll] = useState(null);
    const [payrollHistory, setPayrollHistory] = useState([]);
    const [currentPayroll, setCurrentPayroll] = useState(null);
    const [ytdSummary, setYtdSummary] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadPayrollData();
    }, []);

    const loadPayrollData = async () => {
        setIsLoading(true)
        try {
            const [historyResponse, currentResponse, ytdResponse] = await Promise.all([
                ApiService.getPayrollHistory(),
                ApiService.getCurrentPayroll(),
                ApiService.getYearToDateSummary(),
            ]);
            console.log("currentResponse.data: ",currentResponse.data)
            if (historyResponse.success) setPayrollHistory(historyResponse.data);
            if (currentResponse.success) setCurrentPayroll(currentResponse.data);
            if (ytdResponse.success) setYtdSummary(ytdResponse.data);
        } catch (error) {
            console.error('Payroll data error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewDetails = (payrollData) => {
        loadPayrollDetails(payrollData.id);
    };

    const loadPayrollDetails = async (payrollId) => {
        try {
            const response = await ApiService.getPayrollDetails(payrollId);
            if (response.success) {
                setSelectedPayroll(response.data);
                setShowDetailsModal(true);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to load payroll details');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {isLoading && <Loading />}

            {/* Header */}
            <View style={styles.header}>
                 <MenuIcon/>
                <Text style={styles.headerTitle}>Payroll & Salary</Text>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Current Month */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>December 2024</Text>
                    <PayrollCard
                        type="current"

                        title="Monthly Salary"
                        amount={`₹${currentPayroll?.net_salary}`}
                        period={moment(currentPayroll?.processed_at).format("DD/MM/YYYY")}
                        status={currentPayroll?.status}
                        onViewDetails={()=>handleViewDetails(currentPayroll)}
                    />
                </View>

                {/* Salary Breakdown */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Salary Breakdown</Text>
                    {/* <View style={styles.summaryContainer}>
                        <SummaryItem label="Basic Salary" amount="₹40,000" />
                        <SummaryItem label="HRA" amount="₹20,000" />
                        <SummaryItem label="Special Allowance" amount="₹18,000" />
                        <SummaryItem label="Medical Allowance" amount="₹2,000" />
                        <SummaryItem label="Transport Allowance" amount="₹5,000" />

                        <View style={styles.summaryDivider} />
                        <SummaryItem label="Gross Salary" amount="₹85,000" />

                        <View style={styles.summaryDivider} />
                        <SummaryItem label="Provident Fund" amount="₹4,800" type="deduction" />
                        <SummaryItem label="Professional Tax" amount="₹200" type="deduction" />
                        <SummaryItem label="Income Tax" amount="₹12,500" type="deduction" />

                        <View style={styles.summaryDivider} />
                        <SummaryItem label="Net Salary" amount="₹67,500" type="net" />
                    </View> */}
                    <View style={styles.summaryContainer}>
                        {/* Earnings */}
                        <SummaryItem label="Basic Salary" amount={currentPayroll?.basic_salary} />
                        <SummaryItem label="HRA" amount={currentPayroll?.hra} />
                        <SummaryItem label="Special Allowance" amount={currentPayroll?.special_allowance} />
                        <SummaryItem label="Medical Allowance" amount={currentPayroll?.medical_allowance} />
                        <SummaryItem label="Transport Allowance" amount={currentPayroll?.transport_allowance} />

                        <View style={styles.summaryDivider} />
                        <SummaryItem label="Gross Salary" amount={currentPayroll?.gross_salary} />

                        {/* Deductions */}
                        <View style={styles.summaryDivider} />
                        <SummaryItem label="Provident Fund" amount={currentPayroll?.pf_deduction} type="deduction" />
                        <SummaryItem label="Professional Tax" amount={currentPayroll?.professional_tax} type="deduction" />
                        <SummaryItem label="Income Tax" amount={currentPayroll?.income_tax} type="deduction" />

                        {/* Net Salary */}
                        <View style={styles.summaryDivider} />
                        <SummaryItem label="Net Salary" amount={currentPayroll?.net_salary} type="net" />
                    </View>
                </View>

                {/* Year to Date */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Year to Date (FY {ytdSummary?.year})</Text>
                    <View style={styles.ytdContainer}>
                        <View style={styles.ytdItem}>
                            <FA6 name={"chart-bar"} size={24} color="#059669" />
                            <Text style={styles.ytdLabel}>Total Earnings</Text>
                            <Text style={styles.ytdAmount}>₹{ytdSummary?.summary?.total_gross ?? "0"}</Text>
                        </View>
                        <View style={styles.ytdItem}>
                            <FA6 name={"file-excel"} size={24} color="#DC2626" />
                            <Text style={styles.ytdLabel}>Total Deductions</Text>
                            <Text style={styles.ytdAmount}>₹{ytdSummary?.summary?.total_deductions ?? "0"}</Text>
                        </View>
                        <View style={styles.ytdItem}>
                            <MDI name="calendar" size={24} color="#2563EB" />
                            <Text style={styles.ytdLabel}>Net Pay</Text>
                            <Text style={styles.ytdAmount}>₹{ytdSummary?.summary?.total_net ?? "0"}</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Actions */}
                {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickAction}>
              <FA6 name="file-invoice" size={24} color="#2563EB" />
              <Text style={styles.quickActionText}>TDS Worksheet</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <MDI name="download" size={24} color="#059669" />
              <Text style={styles.quickActionText}>Form-16</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <FA6 name="chart-line" size={24} color="#7C3AED" />
              <Text style={styles.quickActionText}>Salary Revision</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <MDI name="calendar" size={24} color="#EA580C" />
              <Text style={styles.quickActionText}>Payslip History</Text>
            </TouchableOpacity>
          </View>
        </View> */}

                {/* Previous Payslips */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Previous Payslips</Text>
                    {payrollHistory.map((p) => (
                        <PayrollCard
                            key={p.id}
                            title="Monthly Salary"
                            amount={`₹${p?.net_salary}`}
                            period={moment(p?.processed_at).format("DD/MM/YYYY")}
                            status={p?.status}
                            onViewDetails={() => handleViewDetails(p)}
                        />
                    ))}
                </View>
            </ScrollView>

            {
                showDetailsModal && <PayrollDetailsModal
                    visible={showDetailsModal}
                    onClose={() => setShowDetailsModal(false)}
                    payrollData={selectedPayroll}
                />
            }
        </SafeAreaView>
    );
}
