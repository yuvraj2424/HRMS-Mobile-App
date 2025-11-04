import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';
import ApiService from '../../../services/api';
import moment from 'moment';

const NotificationModal = ({ visible, onClose }) => {
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (visible) loadNotifications();
    }, [visible]);

    const loadNotifications = async () => {
        setIsLoading(true);
        try {
            const response = await ApiService.getNotifications();
            console.log("response: ", response)
            if (response.success) {
                setNotifications(response.data.notifications || []);
            }
        } catch (error) {
            console.error('Notifications error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const markAsRead = (id) => {
        ApiService.markNotificationAsRead(id).catch(console.error);
        setNotifications(prev =>
            prev.map(item => (item.id === id ? { ...item, isRead: true } : item))
        );
    };

    const deleteNotification = (id) => {
        setNotifications(prev => prev.filter(item => item.id !== id));
    };

    const NotificationItem = ({ item }) => (
        <TouchableOpacity
            style={[
                styles.notificationItem,
                !item.isRead && styles.unreadNotification,
                item.priority === 'high' && styles.highPriorityNotification
            ]}
            onPress={() => markAsRead(item.id)}
        >
            <View style={styles.notificationContent}>
                <View style={styles.notificationHeader}>
                    <View style={[styles.notificationIcon, { backgroundColor: item.color + '20' }]}>
                        <MDI name={item.icon} size={20} color={item.color} />
                    </View>
                    <View style={styles.notificationMeta}>
                        <Text style={styles.notificationTime}>{moment(item.created_at).format("DD/MM/YYYY")}</Text>
                        {!item.isRead && <View style={styles.unreadDot} />}
                    </View>
                </View>
                <View style={styles.notificationBody}>
                    <Text style={[styles.notificationTitle, !item.isRead && styles.unreadTitle]}>
                        {item.title}
                    </Text>
                    <Text style={styles.notificationDescription}>{item.message}</Text>
                </View>
            </View>
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteNotification(item.id)}
            >
                <MDI name={"close-circle"} size={16} color="#94A3B8" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const unreadCount = notifications.filter(n => !n.isRead).length;

    if (!visible) return null;

    return (
        <View style={styles.fullScreenModal}>
            <SafeAreaView style={styles.fullScreenContainer}>
                {/* Header */}
                <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={onClose} style={styles.backButton}>
                        <MDI name="chevron-left" size={24} color="#1E293B" />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Notifications</Text>
                    <View style={styles.headerSpacer} />
                </View>

                <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                    {/* Stats */}
                    <View style={styles.notificationHeader}>
                        <View style={styles.notificationStats}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{notifications.length}</Text>
                                <Text style={styles.statLabel}>Total</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: '#EF4444' }]}>{unreadCount}</Text>
                                <Text style={styles.statLabel}>Unread</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: '#10B981' }]}>{notifications.length - unreadCount}</Text>
                                <Text style={styles.statLabel}>Read</Text>
                            </View>
                        </View>
                    </View>

                    {/* Notification List */}
                    <View style={styles.notificationList}>
                        <Text style={styles.notificationListTitle}>Recent Notifications</Text>
                        {notifications.map((item) => (
                            <NotificationItem key={item.id} item={item} />
                        ))}
                    </View>

                    {/* Actions */}
                    <View style={styles.notificationActions}>
                        <TouchableOpacity
                            style={styles.markAllReadButton}
                            onPress={() => setNotifications(prev => prev.map(item => ({ ...item, isRead: true })))}
                        >
                            <MDI name="check-circle" size={18} color="#10B981" />
                            <Text style={styles.markAllReadText}>Mark All as Read</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.clearAllButton}
                            onPress={() => setNotifications([])}
                        >
                            <MDI name="close-circle" size={18} color="#EF4444" />
                            <Text style={styles.clearAllText}>Clear All</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

export default NotificationModal;
