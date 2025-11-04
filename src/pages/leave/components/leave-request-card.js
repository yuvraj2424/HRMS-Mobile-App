import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import styles from '../styles';
import moment from 'moment';

const LeaveRequestCard = ({
    type,
    fromDate,
    toDate,
    days,
    status,
    reason,
    onViewDetails,
    onDownload,
}) => {
    // Convert status to lowercase for consistent styling
    const lowerStatus = status?.toLowerCase() || 'pending';

    return (
        <View style={styles.leaveRequestCard}>
            {/* Header */}
            <View style={styles.leaveRequestHeader}>
                <View style={styles.leaveRequestInfo}>
                    <Text style={styles.leaveRequestType}>{type}</Text>
                    <Text style={styles.leaveRequestDays}>{days} day(s)</Text>
                </View>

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

            {/* Dates */}
            <View style={styles.leaveRequestDetails}>
                <Text style={styles.leaveRequestDates}>
                    {moment(fromDate).format('DD/MM/YYYY')} - {moment(toDate).format('DD/MM/YYYY')}
                </Text>
            </View>

            {/* Reason */}
            <Text style={styles.leaveRequestReason}>{reason}</Text>

            {/* Actions */}
            <View style={styles.leaveRequestActions}>
                <TouchableOpacity
                    style={styles.viewDetailsButton}
                    onPress={() =>
                        onViewDetails?.({ type, fromDate, toDate, days, status, reason })
                    }
                >
                    <FontAwesome6 name="eye" size={14} color="#2563EB" />
                    <Text style={styles.viewDetailsText}>View Details</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.downloadButton} onPress={onDownload}>
                    <FontAwesome6 name="file-lines" size={14} color="#059669" />
                    <Text style={styles.downloadText}>Download</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default React.memo(LeaveRequestCard, (prevProps, nextProps) => {
    return (
        prevProps.type === nextProps.type &&
        prevProps.fromDate === nextProps.fromDate &&
        prevProps.toDate === nextProps.toDate &&
        prevProps.days === nextProps.days &&
        prevProps.status === nextProps.status &&
        prevProps.reason === nextProps.reason
    );
});
