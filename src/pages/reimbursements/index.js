import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6'; // for Plus / DollarSign / CheckCircle / Clock / FileText
import MDI from '@react-native-vector-icons/material-design-icons'; // optional if needed
import { SafeAreaView } from 'react-native-safe-area-context';
import ApiService from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import styles from './styles';
import ReimbursementCard from './components/reimbursement-card';
import SubmitReimbursementModal from './components/reimbursement-modal';
import StatsCard from './components/stats-card';
import Loading from '../../components/loader';
import MenuIcon from '../../components/menu-icon';

export default function Reimbursements() {
  const { user } = useAuth();
  const [reimbursements, setReimbursements] = useState([]);
  const [stats, setStats] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReimbursementData();
  }, []);

  const loadReimbursementData = async () => {
    setIsLoading(true)
    try {
      const [reimbursementsResponse, statsResponse] = await Promise.all([
        ApiService.getReimbursements(),
        ApiService.getReimbursementStats(),
      ]);

      if (reimbursementsResponse.success) setReimbursements(reimbursementsResponse.data);
      if (statsResponse.success) setStats(statsResponse.data);
    } catch (error) {
      console.error('Reimbursement data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitReimbursement = async (formData) => {
    try {
      const response = await ApiService.submitReimbursement(formData);
 
      if (response.success) {
        Alert.alert('Success', 'Reimbursement submitted successfully!');
        loadReimbursementData(); // Refresh data
      } else {
        Alert.alert('Error', response.message || 'Failed to submit reimbursement');
      }
    } catch (error) {
      console.log("error: ",error)
      Alert.alert('Error', 'Network error. Please try again.');
    }
  };

  const handleViewDetails = (item) => {
    Alert.alert(
      'Reimbursement Details',
      `Category: ${item.category}\nAmount: ₹${item.amount}\nStatus: ${item.status}\nDate: ${new Date(item.date_incurred).toLocaleDateString()}\n\nDescription: ${item.description}`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {isLoading && <Loading/>}

      {/* Header */}
      <View style={styles.header}>
         <MenuIcon/>
        <Text style={styles.headerTitle}>Reimbursements</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowSubmitModal(true)}
        >
          <MDI name="plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Stats Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatsCard
              icon={(props)=><FA6 name={"money-bill-1"} size={24} color="#6366F1" {...props} />}
              label="Total Claims"
              value={stats?.overall_stats?.total_claims || 0}
              color="#6366F1"
              bgColor="#F0F9FF"
            />
            <StatsCard
              icon={(props)=><FA6 name="clock" size={24} color="#F59E0B"  {...props}/>}
              label="Pending"
              value={stats?.overall_stats?.pending_claims || 0}
              color="#F59E0B"
              bgColor="#FFFBEB"
            />
            <StatsCard
              icon={(props)=><MDI name="check-circle" size={24} color="#10B981" {...props} />}
              label="Approved"
              value={`₹${stats?.overall_stats?.total_approved_amount || 0}`}
              color="#10B981"
              bgColor="#F0FDF4"
            />
          </View>
        </View>

        {/* Recent Reimbursements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Claims</Text>
          {reimbursements.length > 0 ? (
            reimbursements.map((item) => (
              <ReimbursementCard
                key={item.id}
                item={item}
                onViewDetails={handleViewDetails}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <FA6 name={"file"} size={48} color="#9CA3AF" />
              <Text style={styles.emptyStateText}>No reimbursements found</Text>
              <Text style={styles.emptyStateSubtext}>Submit your first expense claim</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {
        showSubmitModal && <SubmitReimbursementModal
        visible={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onSubmit={handleSubmitReimbursement}
      />
      }
    </SafeAreaView>
  );
}
