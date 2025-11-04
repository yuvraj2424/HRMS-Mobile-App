import React, { useEffect, useState, useTransition } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import styles from "../styles"
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import ApiService from "../../../services/api"
import Loading from '../../../components/loader';

const periods = [
    { id: 'week', name: 'This Week', days: 7 },
    { id: 'month', name: 'This Month', days: 30 },
    { id: 'quarter', name: 'This Quarter', days: 90 },
    { id: 'year', name: 'This Year', days: 365 },
];

const ReportsModal = ({ visible, onClose }) => {
    const [selectedPeriod, setSelectedPeriod] = useState('month');
    const [isExporting, setIsExporting] = useState(false);

    const [currentData,setCurrentData] = useState({})
    const [isPending,setPending] = useState(false)

    useEffect(() => {
        getData(selectedPeriod)
    }, [selectedPeriod])

    async function getData(period) {
        setPending(true)
        const res = await ApiService.getAttendanceStats(period)
        if(res?.success)setCurrentData(res?.data)
             setPending(false)
    }

    const handleExport = (format) => {
        setIsExporting(true);
        setTimeout(() => {
            setIsExporting(false);
            Alert.alert('Success', `Report exported as ${format.toUpperCase()} successfully!`);
        }, 2000);
    };

    const AttendanceBreakdown = () => (
        <View style={styles.breakdownContainer}>
            <Text style={styles.breakdownTitle}>Attendance Breakdown</Text>
            <View style={styles.breakdownChart}>
                <View style={styles.chartBar}>
                    <View style={[styles.chartSegment, { flex: parseFloat(currentData?.stats?.present_days), backgroundColor: '#10B981' }]} />
                    <View style={[styles.chartSegment, { flex: parseFloat(currentData?.stats?.absent_days), backgroundColor: '#EF4444' }]} />
                    <View style={[styles.chartSegment, { flex: parseFloat(currentData?.stats?.late_days), backgroundColor: '#F59E0B' }]} />
                </View>
                <View style={styles.chartLegend}>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                        <Text style={styles.legendText}>Present ({currentData?.stats?.present_days})</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
                        <Text style={styles.legendText}>Absent ({ currentData?.stats?.absent_days})</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
                        <Text style={styles.legendText}>Late ({currentData?.stats?.late_days})</Text>
                    </View>
                </View>
            </View>
        </View>
    );

    if (!visible) return null;

    return (
        <View style={styles.fullScreenModal}>
            {isPending && <Loading/>}
            <SafeAreaView style={styles.fullScreenContainer}>
                {/* Header */}
                <View style={styles.reportsHeader}>
                    <TouchableOpacity onPress={onClose} style={styles.backButton}>
                        <MaterialDesignIcons name="chevron-left" size={22} color="#1E293B" />
                    </TouchableOpacity>
                    <Text style={styles.reportsTitle}>Attendance Reports</Text>
                    {/* <TouchableOpacity style={styles.shareButton}>
            <MaterialDesignIcons name={"share"} size={20} color="#6366F1" />
          </TouchableOpacity> */}
                </View>

                <ScrollView style={styles.reportsContent} showsVerticalScrollIndicator={false}>
                    {/* Period Selection */}
                    <View style={styles.periodSection}>
                        <Text style={styles.sectionTitle}>Select Period</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.periodScroll}>
                            {periods.map((period) => (
                                <TouchableOpacity
                                    key={period.id}
                                    style={[styles.periodButton, selectedPeriod === period.id && styles.selectedPeriodButton]}
                                    onPress={() => setSelectedPeriod(period.id)}
                                >
                                    <Text style={[styles.periodButtonText, selectedPeriod === period.id && styles.selectedPeriodButtonText]}>
                                        {period.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Summary Cards */}
                    <View style={styles.summarySection}>
                        <Text style={styles.sectionTitle}>Summary Overview</Text>
                        <View style={styles.summaryGrid}>
                            <MetricCard
                                title="Present Days"
                                value={currentData?.stats?.present_days}
                                subtitle={`out of 5 days`}
                                color="#10B981"
                                bgColor="#F0FDF4"
                                icon={<FontAwesome6 name="circle-check" size={20} color="#10B981" />}
                            />
                            <MetricCard
                                title="Total Hours"
                                value={currentData?.stats?.total_hours ?? "0h"}
                                subtitle={`Avg: ${currentData?.stats?.avg_hours ?? "0h"}`}
                                color="#6366F1"
                                bgColor="#F0F9FF"
                                icon={<FontAwesome6 name="clock" size={20} color="#6366F1" />}
                            />
                            {/* <MetricCard
                title="Productivity"
                value={currentData.productivity}
                subtitle="Performance rating"
                color="#8B5CF6"
                bgColor="#FAF5FF"
                icon={<FontAwesome6 name="arrow-trend-up" size={20} color="#8B5CF6" />}
              />
              <MetricCard
                title="On-Time Rate"
                value={currentData.onTimePercentage}
                subtitle="Punctuality score"
                color="#F59E0B"
                bgColor="#FFFBEB"
                icon={<FontAwesome6 name="stopwatch" size={20} color="#F59E0B" />}
              /> */}
                        </View>
                    </View>

                    {/* Detailed Metrics */}
                    <View style={styles.detailsSection}>
                        <Text style={styles.sectionTitle}>Detailed Metrics</Text>
                        <View style={styles.detailsGrid}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Absent Days</Text>
                                <Text style={[styles.detailValue, { color: '#EF4444' }]}>{currentData?.stats?.absent_days}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Late Arrivals</Text>
                                <Text style={[styles.detailValue, { color: '#F59E0B' }]}>{currentData?.stats?.late_days}</Text>
                            </View>
                            {/* <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Overtime Hours</Text>
                                <Text style={[styles.detailValue, { color: '#8B5CF6' }]}>{currentData.overtime}</Text>
                            </View> */}
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Average Hours</Text>
                                <Text style={[styles.detailValue, { color: '#10B981' }]}>{currentData?.stats?.avg_hours ?? "0"}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Attendance Breakdown */}
                    <View style={styles.chartSection}>
                        <AttendanceBreakdown />
                    </View>

                    {/* Recent Activity */}
                    {/* <View style={styles.activitySection}>
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                        <View style={styles.activityList}>
                            <View style={styles.activityItem}>
                                <View style={[styles.activityDot, { backgroundColor: '#10B981' }]} />
                                <View style={styles.activityContent}>
                                    <Text style={styles.activityTitle}>Perfect Attendance Week</Text>
                                    <Text style={styles.activityDate}>Dec 16-20, 2024</Text>
                                </View>
                                <FontAwesome6 name="circle-check" size={16} color="#10B981" />
                            </View>
                            <View style={styles.activityItem}>
                                <View style={[styles.activityDot, { backgroundColor: '#6366F1' }]} />
                                <View style={styles.activityContent}>
                                    <Text style={styles.activityTitle}>Overtime Completed</Text>
                                    <Text style={styles.activityDate}>Dec 18, 2024 • 2.5 hours</Text>
                                </View>
                                <FontAwesome6 name="clock" size={16} color="#6366F1" />
                            </View>
                           
                        </View>
                    </View> */}

                    {/* Export Section */}
                    {/* <View style={styles.exportSection}>
                        <Text style={styles.sectionTitle}>Export Report</Text>
                        <View style={styles.exportButtons}>
                            <TouchableOpacity
                                style={[styles.exportButton, isExporting && styles.exportButtonDisabled]}
                                onPress={() => handleExport('pdf')}
                                disabled={isExporting}
                            >
                                <FontAwesome6 name="file-pdf" size={18} color="#FFFFFF" />
                                <Text style={styles.exportButtonText}>
                                    {isExporting ? 'Exporting...' : 'Export PDF'}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.exportButtonSecondary, isExporting && styles.exportButtonDisabled]}
                                onPress={() => handleExport('excel')}
                                disabled={isExporting}
                            >
                                <FontAwesome6 name="file-excel" size={18} color="#10B981" />
                                <Text style={styles.exportButtonSecondaryText}>
                                    {isExporting ? 'Exporting...' : 'Export Excel'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View> */}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

export default ReportsModal;

const MetricCard = React.memo(
  ({ title, value, subtitle, color, bgColor, icon }) => (
    <View style={[styles.reportMetricCard, { backgroundColor: bgColor }]}>
      <View style={styles.reportMetricHeader}>
        <View style={[styles.reportMetricIcon, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
        <Text style={[styles.reportMetricValue, { color }]}>{value}</Text>
      </View>
      <Text style={styles.reportMetricTitle}>{title}</Text>
      {subtitle && <Text style={styles.reportMetricSubtitle}>{subtitle}</Text>}
    </View>
  ),
  (prevProps, nextProps) => {
    return (
      prevProps.title === nextProps.title &&
      prevProps.value === nextProps.value &&
      prevProps.subtitle === nextProps.subtitle &&
      prevProps.color === nextProps.color &&
      prevProps.bgColor === nextProps.bgColor &&
      prevProps.icon === nextProps.icon
    );
  }
);
