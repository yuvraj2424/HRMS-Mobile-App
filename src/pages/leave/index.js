import React, { useCallback, useEffect, useState } from 'react';
import {
    View, Text, ScrollView, StatusBar,
    TouchableOpacity, Alert
} from 'react-native';

import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import LeaveBalanceCard from './components/leave-balance-card';
import LeaveRequestCard from './components/leave-request-card';
import ApplyLeaveModal from './components/apply-leave-modal';
import LeaveDetailsModal from './components/leave-detail-modal';
import styles from './styles';
import ApiService from "../../services/api"
import Loading from '../../components/loader';
import MenuIcon from '../../components/menu-icon';

const COLORS = ["#6366F1", "#10B981", "#8B5CF6", "#F59E0B"]

export default function Leave() {
    const [canApplyLeave, setCanApplyLeave] = useState(true);
    const [showApplyLeaveModal, setShowApplyLeaveModal] = useState(false);
    const [showLeaveDetailsModal, setShowLeaveDetailsModal] = useState(false);
    const [selectedLeaveData, setSelectedLeaveData] = useState(null);
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [checkInTime, setCheckInTime] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [todayHours, setTodayHours] = useState('0h 0m');

    const [recentLeaveData, setRecentLeaveData] = useState([])
    const [balanceLeaveData, setBalanceLeaveData] = useState([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        getData()
    }, []);

    async function getData() {
        setLoading(true)
        try { //new Date().getFullYear()
            const [leaveBalance, recentLeave] = await Promise.all([
                ApiService.getLeaveBalance('2024'),
                ApiService.getLeaveApplications()
            ]);

            setRecentLeaveData(recentLeave?.data)
            setBalanceLeaveData(leaveBalance?.data)
        } catch (error) {

        } finally {
            setLoading(false)
        }

    }

    const onViewDetails = useCallback((props) => {
        console.log("props: ", props)
        setSelectedLeaveData(props)
        setShowLeaveDetailsModal(true)

    }, [])

    const handleCheckInOut = async () => {
        setIsProcessing(true);
        if (!isCheckedIn) {
            const today = new Date().toISOString().split('T')[0];
            const res = await ApiService.checkIn(today, "Office")
            if (res?.success) {
                setIsCheckedIn(true);
                setCheckInTime(new Date());
                setIsLoading(false);

                setTodayHours('0h 0m');
            }

            Alert.alert('', res?.message);

        } else {
            // const now = new Date();
            // const hoursWorked = checkInTime
            //   ? `${Math.floor((now - checkInTime) / (1000 * 60 * 60))}h ${Math.floor(((now - checkInTime) % (1000 * 60 * 60)) / (1000 * 60))}m`
            //   : '8h 30m';
            // setIsCheckedIn(false);
            // setTodayHours(hoursWorked);

            const res = await ApiService.checkOut()
            setIsCheckedIn(false);
            Alert.alert('', res?.message);
        }
        setIsProcessing(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            {loading && <Loading />}

            {/* Header */}
            <View style={styles.header}>
                 <MenuIcon/>
                <Text style={styles.headerTitle}>Leave & Attendance</Text>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>

                {/* Notice */}
                {!canApplyLeave && (
                    <View style={styles.noticeContainer}>
                        <View style={styles.noticeCard}>
                            <FA6 name="circle-exclamation" size={20} color="#F59E0B" />
                            <View style={styles.noticeContent}>
                                <Text style={styles.noticeTitle}>Leave Applications Temporarily Disabled</Text>
                                <Text style={styles.noticeText}>
                                    System maintenance in progress. Leave applications will be restored soon.
                                </Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.quickActionsRow}>

                        {/* Check In / Out */}
                        <TouchableOpacity
                            style={[
                                styles.quickActionLarge,
                                isCheckedIn ? styles.checkOutAction : styles.checkInAction,
                                isProcessing && styles.processingAction
                            ]}
                            onPress={handleCheckInOut}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <FA6 name="clock" size={24} color="#FFFFFF" />
                            ) : isCheckedIn ? (
                                <FA6 name="circle-xmark" size={24} color="#FFFFFF" />
                            ) : (
                                <FA6 name="circle-check" size={24} color="#FFFFFF" />
                            )}
                            <Text style={styles.quickActionLargeText}>
                                {isProcessing ? 'Processing...' : isCheckedIn ? 'Check Out' : 'Check In'}
                            </Text>
                            <Text style={styles.quickActionSubtext}>
                                {isProcessing ? 'Please wait' :
                                    isCheckedIn ? `Since ${checkInTime?.toLocaleTimeString()}` : 'Mark attendance'}
                            </Text>
                        </TouchableOpacity>

                        {/* Apply Leave */}
                        <TouchableOpacity
                            style={[
                                styles.quickActionLarge,
                                canApplyLeave ? styles.leaveAction : styles.disabledAction
                            ]}
                            disabled={!canApplyLeave}
                            onPress={() => setShowApplyLeaveModal(true)}
                        >
                            <MDI name="calendar-month" size={24} color="#FFFFFF" />
                            <Text style={styles.quickActionLargeText}>Apply Leave</Text>
                            <Text style={styles.quickActionSubtext}>
                                {canApplyLeave ? 'Request time off' : 'Currently disabled'}
                            </Text>
                        </TouchableOpacity>

                    </View>
                </View>

                {
                    balanceLeaveData && balanceLeaveData.length > 0 &&
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Leave Balance</Text>
                        <View style={styles.balanceGrid}>
                            {
                                balanceLeaveData.map((item, index) => (
                                    <LeaveBalanceCard
                                        key={index}
                                        type={item?.leave_type}
                                        available={item?.remaining_days}
                                        total={item?.allocated_days}
                                        color={COLORS[index % COLORS.length]}
                                        bgColor="#F0F9FF"
                                    />
                                ))
                            }

                        </View>
                    </View>
                }

                {
                    recentLeaveData && recentLeaveData.length > 0 &&
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Recent Leave Requests</Text>
                        {
                            recentLeaveData.map((item, index) => (
                                <LeaveRequestCard
                                    key={index}
                                    onViewDetails={onViewDetails}
                                    type={item?.leave_type}
                                    fromDate={item?.from_date}
                                    toDate={item?.to_date}
                                    days={item?.days_requested}
                                    status={item?.status}
                                    reason={item?.reason}
                                />
                            ))
                        }

                    </View>
                }
            </ScrollView>

            {
                showApplyLeaveModal &&
                <ApplyLeaveModal
                    visible={showApplyLeaveModal}
                    onClose={() => setShowApplyLeaveModal(false)}
                />
            }
            {
                showLeaveDetailsModal &&
                <LeaveDetailsModal
                    visible={showLeaveDetailsModal}
                    onClose={() => setShowLeaveDetailsModal(false)}
                    leaveData={selectedLeaveData}
                />
            }
        </SafeAreaView>
    );
}
