import { Text } from "react-native-paper";
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import LinearGradient from 'react-native-linear-gradient';
import { EvilIcons } from '@react-native-vector-icons/evil-icons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import MetricCard from "./components/metric-card"
import QuickLinkCard from "./components/quick-link"
import AnnouncementCard from "./components/announcement-card"
import styles from "./styles";
import React, { useEffect, useState, useTransition } from "react";
import { useAuth } from '../../contexts/AuthContext';
import ApiService from '../../services/api';
import Loading from "../../components/loader"
import { useNavigation } from "@react-navigation/native";
import MenuIcon from "../../components/menu-icon"

function DashboardScreen() {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigation = useNavigation()

    useEffect(() => {
        loadDashboardData();
    }, [])

    const loadDashboardData = async () => {
        try {
            const [dashboardResponse, announcementsResponse] = await Promise.all([
                ApiService.getDashboardData(),
                ApiService.getAnnouncements(5),
            ]);

            console.log(dashboardResponse.data)
            if (dashboardResponse.success) {
                setDashboardData(dashboardResponse.data);
            }

            if (announcementsResponse.success) {
                setAnnouncements(announcementsResponse.data);
            }
        } catch (error) {
            console.error('Dashboard data error:', error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            {isLoading && <Loading />}
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.header}
                >
                    <MenuIcon color="white"/>
                    <View>
                        <Text style={styles.greeting}>Good morning,</Text>
                        <Text style={styles.userName}>{user?.first_name} {user?.last_name}</Text>
                        <Text style={styles.userRole}>{user?.designation_name}</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.notificationButton}>
                            <EvilIcons name="bell" size={28} color="rgba(255, 255, 255, 0.9)" />
                            <View style={styles.notificationBadge}>
                                <Text style={styles.badgeText}>{dashboardData?.notifications?.length || 0}</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>

                <View style={styles.section}>
                    
                    <Text style={styles.sectionTitle}>Overview</Text>
                    <View style={styles.metricsGrid}>
                        <MetricCard
                            icon={() => <FontAwesome6 name="clock" size={22} color="#6366F1" />}
                            label="Hours This Week"
                            value={dashboardData?.week_stats?.total_hours || "0h"}
                            change={5}
                            color="#6366F1"
                            bgColor="#F0F9FF"
                        />
                        {/* <MetricCard
                            icon={() => <MaterialDesignIcons name="trending-up" size={22} color="#10B981" />}
                            label="Performance"
                            value="94%"
                            change={2}
                            color="#10B981"
                            bgColor="#F0FDF4"
                        /> */}
                        <MetricCard
                            icon={() => <MaterialDesignIcons name="trophy-award" size={22} color="#F59E0B" />}
                            label="Leave Balance"
                            value={`${dashboardData?.leave_balance?.remaining_days || 0} days`}
                            color="#F59E0B"
                            bgColor="#FFFBEB"
                        />
                        {/* <MetricCard
                            icon={() => <MaterialDesignIcons name="users" size={22} color="#8B5CF6" />}
                            label="Team Rating"
                            value="4.8/5"
                            change={1}
                            color="#8B5CF6"
                            bgColor="#FAF5FF"
                        /> */}
                    </View>
                </View>

                {/* Today's Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Today's Summary</Text>
                    <View style={styles.todaySummary}>
                        <View style={styles.summaryItem}>
                            <View style={styles.summaryIcon}>
                                <FontAwesome6 name="clock" size={20} color="#10B981" />
                            </View>
                            <View style={styles.summaryContent}>
                                <Text style={styles.summaryLabel}>Check-in Time</Text>
                                <Text style={styles.summaryValue}>
                                    {dashboardData?.today_attendance?.check_in_time || '--:--'}
                                </Text>
                            </View>
                        </View>
                        {/* <View style={styles.summaryDivider} /> */}
                        {/* <View style={styles.summaryItem}>
                            <View style={styles.summaryIcon}>
                                <FontAwesome6 name="circle-check" size={20} color="#6366F1" />
                            </View>
                            <View style={styles.summaryContent}>
                                <Text style={styles.summaryLabel}>Status</Text>
                                <Text style={styles.summaryValue}>
                                    {dashboardData?.today_attendance?.status || 'Not Marked'}
                                </Text>
                            </View>
                        </View> */}
                        <View style={styles.summaryDivider} />
                        <View style={styles.summaryItem}>
                            <View style={styles.summaryIcon}>
                                <MaterialDesignIcons name="trending-up" size={20} color="#F59E0B" />
                            </View>
                            <View style={styles.summaryContent}>
                                <Text style={styles.summaryLabel}>Hours Today</Text>
                                <Text style={styles.summaryValue}>
                                    {dashboardData?.today_attendance?.total_hours || '0h 0m'}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Quick Links */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Access</Text>
                    <View style={styles.quickLinksGrid}>
                        <QuickLinkCard
                            icon={() => <FontAwesome6 name={"money-bill-1"} size={22} color="#10B981" />}
                            title="Payslip"
                            subtitle="December 2024"
                            color="#10B981"
                            isDisabled={false}
                            onPress={() => navigation.navigate("Payroll")}
                        />
                        <QuickLinkCard
                            icon={() => <FontAwesome6 name="calendar-days" size={22} color="#8B5CF6" />}
                            title="Apply Leave"
                            subtitle="5 days remaining"
                            color="#8B5CF6"
                            isDisabled={false}
                            onPress={() => navigation.navigate("Leave")}
                        />
                        <QuickLinkCard
                            icon={() => <FontAwesome6 name="clock" size={22} color="#6366F1" />}
                            title="Attendance"
                            subtitle="Mark today"
                            color="#6366F1"
                            onPress={() => navigation.navigate("Attendance")}
                        />
                        <QuickLinkCard
                            icon={() => <FontAwesome6 name="file-lines" size={22} color="#F59E0B" />}
                            title="Claims"
                            subtitle="2 pending"
                            color="#F59E0B"
                            isDisabled={false}
                            onPress={() => navigation.navigate("Reimbursement")}
                        />
                    </View>
                </View>

                {/* Announcements */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Announcements</Text>
                    {announcements && announcements.length > 0 && announcements.map((announcement, index) => (
                        <AnnouncementCard
                            key={index}
                            title={announcement.title}
                            description={announcement.description}
                            date={new Date(announcement.created_at).toLocaleDateString()}
                            type={announcement.type}
                            isUrgent={announcement.is_urgent}
                        />
                    ))}
                </View>

                {/* Support Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Need Help?</Text>
                    <View style={styles.supportGrid}>
                        <TouchableOpacity
                            style={styles.supportButton}
                            onPress={() => console.log('HR Support contacted')}
                        >
                            <MaterialDesignIcons name="phone" size={20} color="#FFFFFF" />
                            <Text style={styles.supportButtonText}>HR Support</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.supportButton, styles.secondaryButton]}
                            onPress={() => console.log('IT Helpdesk contacted')}
                        >
                            <EvilIcons name="bell" size={24} color="#6366F1" />
                            <Text style={[styles.supportButtonText, styles.secondaryButtonText]}>IT Helpdesk</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default React.memo(DashboardScreen);