import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import styles from '../styles';

const QuickLinkCard = ({ icon: Icon, title, subtitle, onPress, color = '#6366F1', isDisabled = false }) => {

    return (
        <TouchableOpacity
            style={[styles.quickLinkCard, isDisabled && styles.disabledCard]}
            onPress={isDisabled ? null : onPress}
            disabled={isDisabled}
        >
            <View style={[styles.quickLinkIcon, { backgroundColor: color + '20' }]}>
                <Icon size={24} color={color} />
            </View>
            <View style={styles.quickLinkContent}>
                <Text style={[styles.quickLinkTitle, isDisabled && styles.disabledText]}>{title}</Text>
                <Text style={[styles.quickLinkSubtitle, isDisabled && styles.disabledSubtext]}>{subtitle}</Text>
                {isDisabled && <Text style={styles.disabledLabel}>Not Available</Text>}
            </View>
        </TouchableOpacity>
    )
};

export default QuickLinkCard