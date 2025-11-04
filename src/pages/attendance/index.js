import React, { useEffect, useState } from 'react';
import {
    StatusBar,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import moment from "moment"
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { EvilIcons } from '@react-native-vector-icons/evil-icons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import ApiService from '../../services/api';
import AttendanceCard from './components/attendance-card';
import ReportsModal from './components/reports-modal';
import StatsCard from './components/stats-card';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import styles from './styles';
import Loading from '../../components/loader';
import { capitalizeFirst } from "../../utility"
import dayjs from "dayjs"
import MenuIcon from '../../components/menu-icon';

function AttendanceScreen() {
    const { user } = useAuth();
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [checkInTime, setCheckInTime] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showReportsModal, setShowReportsModal] = useState(false);

    const [attendanceData, setAttendanceData] = useState([]);
    const [statsData, setStatsData] = useState({})

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        loadAttendanceData();

        return () => clearInterval(timer);
    }, []);

    const loadAttendanceData = async () => {
        try {
            setIsLoading(true)
            const [attendanceResponse, statsResponse] = await Promise.all([
                ApiService.getAttendance(),
                ApiService.getAttendanceStats('week')
            ]);

            console.log("statsResponse?.data: ",attendanceResponse.data)
            if (statsResponse?.success) setStatsData(statsResponse?.data)
            if (attendanceResponse.success) {
                setAttendanceData(attendanceResponse.data);

                // Check if already checked in today
                const today = new Date().toISOString().split('T')[0];
                const todayRecord = attendanceResponse.data.find(record =>
                    moment(record.date).format('YYYY-MM-DD') == today && record.check_in_time && !record.check_out_time
                );
                console.log("todayRecord: ", todayRecord)

                if (todayRecord) {
                    setIsCheckedIn(true);
                    setCheckInTime(new Date(`${today}T${todayRecord.check_in_time}`));
                }
            }
            setIsLoading(false)
        } catch (error) {

        }
    }

    const handleCheckIn = async () => {
        setIsLoading(true);
        // Simulate API call
        const today = new Date().toISOString().split('T')[0];
        const res = await ApiService.checkIn(today, "Office")
        if (res?.success) {
            setIsCheckedIn(true);
            setCheckInTime(new Date());
            setIsLoading(false);
        }

        Alert.alert('', res?.message);
    };

    const handleCheckOut = async () => {
        setIsLoading(true);
        // Simulate API call
        const res = await ApiService.checkOut()
        setIsCheckedIn(false);
        setIsLoading(false);
        Alert.alert('', res?.message);
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <SafeAreaView style={styles.container}>

            {isLoading && <Loading />}
            {/* Header */}
            <View style={styles.header}>
                <MenuIcon/>
                <View>
                    <Text style={styles.headerTitle}>Attendance</Text>
                    <Text style={styles.headerSubtitle}>{formatDate(currentTime)}</Text>
                </View>
                <View style={styles.currentTimeContainer}>
                    <Text style={styles.currentTime}>{formatTime(currentTime)}</Text>
                </View>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Check-in/Check-out Section */}
                <View style={styles.section}>
                    <View style={styles.enhancedCheckInContainer}>
                        <View style={styles.statusCard}>
                            <View style={styles.statusHeader}>
                                <View style={styles.statusIndicator}>
                                    <View
                                        style={[
                                            styles.statusDot,
                                            isCheckedIn ? styles.checkedInDot : styles.checkedOutDot,
                                        ]}
                                    />
                                    <View>
                                        <Text style={styles.statusLabel}>
                                            {isCheckedIn ? 'Currently Working' : 'Not Checked In'}
                                        </Text>
                                        {checkInTime && (
                                            <Text style={styles.checkInTimeText}>
                                                Since {formatTime(checkInTime)}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                                <View style={styles.locationBadge}>
                                    <EvilIcons name="location" size={16} color="#059669" />
                                    <Text style={styles.locationText}>{statsData?.today?.location ? statsData?.today?.location : 'NA'}</Text>
                                </View>
                            </View>

                            <View style={styles.checkInActions}>
                                {/* Check In / Check Out button */}
                                <TouchableOpacity
                                    style={[
                                        styles.primaryCheckInButton,
                                        isCheckedIn
                                            ? styles.checkOutButton
                                            : styles.checkInButtonActive,
                                        isLoading && styles.buttonDisabled,
                                    ]}
                                    onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <Text style={styles.buttonText}>Processing...</Text>
                                    ) : (
                                        <>
                                            {isCheckedIn ? (
                                                <MaterialDesignIcons name="square" size={20} color="#FFFFFF" />
                                            ) : (
                                                <MaterialDesignIcons name="play" size={20} color="#FFFFFF" />
                                            )}
                                            <Text style={styles.buttonText}>
                                                {isCheckedIn ? 'Check Out' : 'Check In'}
                                            </Text>
                                        </>
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.secondaryButton}
                                    onPress={() => setShowReportsModal(true)}
                                >
                                    <MaterialDesignIcons name="chart-bar" size={18} color="#6366F1" />
                                    <Text style={styles.secondaryButtonText}>View Reports</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Today's Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Today's Summary</Text>
                    <View style={styles.statsGrid}>
                        <StatsCard
                            icon={(props) => (
                                <FontAwesome6 name="clock" {...props} color="#6366F1" />
                            )}
                            label="Hours Worked"
                            value={statsData?.today?.total_hours ? statsData?.today?.total_hours : '0h 0m'}
                            color="#6366F1"
                            bgColor="#F0F9FF"
                        />
                        {/* <StatsCard
                            icon={(props) => (
                                <FontAwesome6 name="arrow-trend-up" {...props} color="#10B981" />
                            )}
                            label="Productivity"
                            value="92%"
                            color="#10B981"
                            bgColor="#F0FDF4"
                        /> */}
                        <StatsCard
                            icon={(props) => (
                                <EvilIcons name="location" {...props} color="#F59E0B" />
                            )}
                            label="Location"
                            value={statsData?.today?.location ? statsData?.today?.location : 'NA'}
                            color="#F59E0B"
                            bgColor="#FFFBEB"
                        />
                    </View>
                </View>

                {/* This Week Overview */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>This Week Overview</Text>
                    <View style={styles.weeklyStats}>
                        <View style={styles.weeklyStatItem}>
                            <Text style={styles.weeklyStatValue}>{statsData?.stats?.total_hours ? statsData?.stats?.total_hours : '0h 0m'}</Text>
                            <Text style={styles.weeklyStatLabel}>Total Hours</Text>
                        </View>
                        <View style={styles.weeklyStatDivider} />
                        <View style={styles.weeklyStatItem}>
                            <Text style={styles.weeklyStatValue}>{statsData?.stats?.present_days ? statsData?.stats?.present_days : '0'}/5</Text>
                            <Text style={styles.weeklyStatLabel}>Days Present</Text>
                        </View>
                        <View style={styles.weeklyStatDivider} />
                        <View style={styles.weeklyStatItem}>
                            <Text style={styles.weeklyStatValue}>{statsData?.stats?.late_days ? statsData?.stats?.late_days : '0'}</Text>
                            <Text style={styles.weeklyStatLabel}>Late Days</Text>
                        </View>
                    </View>
                </View>

                {/* Recent Attendance */}
                {
                    attendanceData && attendanceData.length > 0 &&
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Recent Attendance</Text>
                        {
                            attendanceData.map((attendance, index) => (
                                <AttendanceCard
                                    key={index}
                                    date={attendance?.date && dayjs(attendance?.date).format("DD/MM/YYYY")}
                                    checkIn={attendance?.check_in_time ? attendance?.check_in_time : null}
                                    checkOut={attendance?.check_out_time ? attendance?.check_out_time : null}
                                    status={attendance?.status && capitalizeFirst(attendance?.status)}
                                    totalHours={attendance?.total_hours}
                                    location={attendance?.location}
                                />
                            ))
                        }

                    </View>
                }
            </ScrollView>

            {/* Reports Modal */}
            {
                showReportsModal &&
                <ReportsModal
                    visible={showReportsModal}
                    onClose={() => setShowReportsModal(false)}
                />
            }
        </SafeAreaView>
    );
}

export default AttendanceScreen;