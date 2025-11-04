import React from 'react';
import { View, Text } from 'react-native';
import styles from '../styles';
import MDI from '@react-native-vector-icons/material-design-icons';

const AnnouncementCard = ({ title, description, date, isUrgent = false, type = 'info' }) => {

    function getIcon(type) {
        switch (type) {
            case "success":
                return <MDI name="check" size={16} color="#10B981" />
            case "warning":
                return <MDI name="alert" size={16} color="#F59E0B" />

            default:
                return  <MDI name="bell" size={16} color="#EF4444" />
        }
    }
    return (
        <View
            style={[
                styles.announcementCard,
                isUrgent && styles.urgentAnnouncement,
                type === 'success' && styles.successAnnouncement,
                type === 'warning' && styles.warningAnnouncement,
            ]}
        >
            <View style={styles.announcementHeader}>
                <View style={styles.announcementTitleContainer}>
                    {type && getIcon(type)}
                    {/* {isUrgent && <MDI name="bell" size={16} color="#EF4444" />} */}
                    <Text style={styles.announcementTitle}>{title}</Text>
                </View>

                {isUrgent && (
                    <View style={styles.urgentBadge}>
                        <Text style={styles.urgentText}>Urgent</Text>
                    </View>
                )}
            </View>

            <Text style={styles.announcementDescription}>{description}</Text>
            <Text style={styles.announcementDate}>{date}</Text>
        </View>
    );
};

export default React.memo(AnnouncementCard, (prevProps, nextProps) => {
    return (
        prevProps.title === nextProps.title &&
        prevProps.description === nextProps.description &&
        prevProps.date === nextProps.date &&
        prevProps.isUrgent === nextProps.isUrgent &&
        prevProps.type === nextProps.type
    );
});
