import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Modal,
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';
import moment from 'moment';

const LeaveDetailsModal = ({ visible, onClose, leaveData, onDownload, onPrint }) => {
    if (!visible || !leaveData) return null;
 const lowerStatus = leaveData?.status?.toLowerCase() || 'pending';
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.detailsModalContainer}>
                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Leave Request Details</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <MDI name={"close"} size={22} color="#64748B" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.detailsContent} showsVerticalScrollIndicator={false}>
                        {/* Status Header */}
                        <View style={styles.detailsHeader}>
                            <View style={styles.detailsStatusContainer}>
                                <Text style={styles.detailsLeaveType}>{leaveData.type}</Text>
                                <View
                                    style={[
                                        styles.requestStatus,
                                        lowerStatus === 'approved'
                                            ? styles.approvedStatus
                                            : lowerStatus === 'rejected'
                                                ? styles.rejectedStatus
                                                : styles.pendingStatus,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.requestStatusText,
                                            lowerStatus === 'approved'
                                                ? styles.approvedText
                                                : lowerStatus === 'rejected'
                                                    ? styles.rejectedText
                                                    : styles.pendingText,
                                        ]}
                                    >
                                        {lowerStatus.charAt(0).toUpperCase() + lowerStatus.slice(1)}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.detailsDuration}>{leaveData.days} day(s)</Text>
                        </View>

                        {/* Leave Information */}
                        <View style={styles.detailsSection}>
                            <Text style={styles.detailsSectionTitle}>Leave Information</Text>
                            <View style={styles.detailsInfoGrid}>
                                <View style={styles.detailsInfoItem}>
                                    <Text style={styles.detailsInfoLabel}>From Date</Text>
                                    <Text style={styles.detailsInfoValue}> {moment(leaveData?.fromDate).format('DD/MM/YYYY')}</Text>
                                </View>
                                <View style={styles.detailsInfoItem}>
                                    <Text style={styles.detailsInfoLabel}>To Date</Text>
                                    <Text style={styles.detailsInfoValue}>{moment(leaveData?.toDate).format('DD/MM/YYYY')}</Text>
                                </View>
                                <View style={styles.detailsInfoItem}>
                                    <Text style={styles.detailsInfoLabel}>Duration</Text>
                                    <Text style={styles.detailsInfoValue}>{leaveData.days} day(s)</Text>
                                </View>
                                <View style={styles.detailsInfoItem}>
                                    <Text style={styles.detailsInfoLabel}>Leave Type</Text>
                                    <Text style={styles.detailsInfoValue}>{leaveData.type}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Reason */}
                        <View style={styles.detailsSection}>
                            <Text style={styles.detailsSectionTitle}>Reason</Text>
                            <View style={styles.reasonContainer}>
                                <Text style={styles.reasonText}>{leaveData.reason}</Text>
                            </View>
                        </View>

                        {/* Actions */}
                        <View style={styles.detailsActions}>
                            <TouchableOpacity
                                style={styles.detailsActionButton}
                                onPress={onDownload}
                            >
                                <FontAwesome6 name="file-pdf" size={16} color="#2563EB" />
                                <Text style={styles.detailsActionText}>Download PDF</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.detailsActionButton}
                                onPress={onPrint}
                            >
                                <MDI name={"printer"} size={16} color="#059669" />
                                <Text style={styles.detailsActionText}>Print</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

export default LeaveDetailsModal;
