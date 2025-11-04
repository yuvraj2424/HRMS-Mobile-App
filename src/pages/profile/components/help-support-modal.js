import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';

const HelpSupportModal = ({ visible, onClose }) => {

  const ContactOption = ({ icon: Icon, title, subtitle, onPress, color }) => (
    <TouchableOpacity style={styles.helpContactOption} onPress={onPress}>
      <View style={[styles.helpContactIcon, { backgroundColor: color + '20' }]}>
        <Icon size={24} color={color} />
      </View>
      <View style={styles.helpContactContent}>
        <Text style={styles.helpContactTitle}>{title}</Text>
        <Text style={styles.helpContactSubtitle}>{subtitle}</Text>
      </View>
      <MDI name="chevron-right" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );

  const FAQItem = ({ question, answer }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    return (
      <View style={styles.faqItem}>
        <TouchableOpacity 
          style={styles.faqQuestion}
          onPress={() => setIsExpanded(!isExpanded)}
        >
          <Text style={styles.faqQuestionText}>{question}</Text>
          <MDI 
            name="chevron-right"
            size={16} 
            color="#64748B" 
            style={[styles.faqChevron, isExpanded && styles.faqChevronExpanded]} 
          />
        </TouchableOpacity>
        {isExpanded && (
          <Text style={styles.faqAnswer}>{answer}</Text>
        )}
      </View>
    );
  };

  if (!visible) return null;

  return (
    <View style={styles.fullScreenModal}>
      <SafeAreaView style={styles.fullScreenContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <MDI name="chevron-left" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Help & Support</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.helpHeader}>
            <FA6 name={"circle-question"} size={32} color="#6366F1" />
            <Text style={styles.helpHeaderTitle}>How can we help you?</Text>
            <Text style={styles.helpHeaderSubtitle}>
              Get support, find answers, or contact our team
            </Text>
          </View>

          {/* Contact Support */}
          <View style={styles.helpSection}>
            <Text style={styles.helpSectionTitle}>Contact Support</Text>
            <ContactOption
              icon={(props) => <FA6 name="message" {...props} />}
              title="Live Chat"
              subtitle="Available 24/7 • Average response: 2 min"
              color="#10B981"
              onPress={() => Alert.alert('Live Chat', 'Opening chat support...')}
            />
            <ContactOption
              icon={(props) => <FA6 name="envelope" {...props} />}
              title="Email Support"
              subtitle="support@company.com • Response within 24 hours"
              color="#2563EB"
              onPress={() => Alert.alert('Email', 'Opening email client...')}
            />
            <ContactOption
              icon={(props) => <FA6 name="phone" {...props} />}
              title="Phone Support"
              subtitle="+1 (555) 123-4567 • Mon-Fri 9AM-6PM EST"
              color="#F59E0B"
              onPress={() => Alert.alert('Phone', 'Calling support...')}
            />
          </View>

          {/* FAQ */}
          <View style={styles.helpSection}>
            <Text style={styles.helpSectionTitle}>Frequently Asked Questions</Text>
            <FAQItem
              question="How do I apply for leave?"
              answer="Go to the Leave tab and tap 'Apply Leave'. Select your leave type, dates, and provide a reason for your request."
            />
            <FAQItem
              question="Where can I view my payslip?"
              answer="Your payslips are available in the Payroll tab. You can view details and download PDF copies."
            />
            <FAQItem
              question="How do I submit expense claims?"
              answer="Use the Reimbursements tab to submit new claims. You can scan receipts or manually enter details."
            />
            <FAQItem
              question="Can I change my personal information?"
              answer="Contact HR to update your personal information. Some details can be updated through the Profile section."
            />
            <FAQItem
              question="How do I reset my password?"
              answer="Go to Profile > Change Password to update your password. You'll need your current password to make changes."
            />
            <FAQItem
              question="Why can't I see my attendance records?"
              answer="Attendance records are updated in real-time. If you don't see recent records, try refreshing the app or contact IT support."
            />
          </View>

          {/* Quick Links */}
          <View style={styles.helpSection}>
            <Text style={styles.helpSectionTitle}>Quick Links</Text>
            {['User Guide','Video Tutorials','System Status','Release Notes'].map((link, index) => (
              <TouchableOpacity style={styles.helpQuickLink} key={index}>
                <MDI name={"arrow-up-right"} size={16} color="#6366F1" />
                <Text style={styles.helpQuickLinkText}>{link}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default HelpSupportModal;
