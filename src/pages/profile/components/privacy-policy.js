import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import styles from '../styles';

const PrivacyPolicyModal = ({ visible, onClose }) => {
  if (!visible) return null;

  // Policy sections data
  const policySections = [
    {
      title: 'Data Collection',
      text: 'We collect information you provide directly to us, such as when you create an account, use our services, or contact us for support. This includes personal information like your name, email address, and employment details.'
    },
    {
      title: 'Data Usage',
      text: 'We use your information to provide, maintain, and improve our services, process transactions, send you technical notices and support messages, and communicate with you about products, services, and promotional offers.'
    },
    {
      title: 'Data Security',
      text: 'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. All data is encrypted in transit and at rest using industry-standard encryption protocols.'
    },
    {
      title: 'Data Retention',
      text: 'We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, resolve disputes, and enforce agreements.'
    },
    {
      title: 'Third-Party Services',
      text: 'We may use third-party services to help us operate our business and provide services to you. These third parties have access to your personal information only to perform specific tasks on our behalf and are obligated not to disclose or use it for other purposes.'
    },
    {
      title: 'Your Rights',
      text: 'You have the right to access, update, or delete your personal information. You may also opt out of certain communications from us. To exercise these rights, please contact our privacy team using the information below.'
    },
  ];

  return (
    <View style={styles.fullScreenModal}>
      <SafeAreaView style={styles.fullScreenContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <MDI name="chevron-left" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Privacy Policy</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Top Policy Header */}
          <View style={styles.policyHeader}>
            <MDI name={"shield"} size={32} color="#6366F1" />
            <Text style={styles.policyHeaderTitle}>Your Privacy Matters</Text>
            <Text style={styles.policyHeaderSubtitle}>Last updated: December 20, 2024</Text>
          </View>

          {/* Policy Sections */}
          {policySections.map((section, index) => (
            <View style={styles.policySection} key={index}>
              <Text style={styles.policyTitle}>{section.title}</Text>
              <Text style={styles.policyText}>{section.text}</Text>
            </View>
          ))}

          {/* Contact Section */}
          <View style={styles.policySection}>
            <Text style={styles.policyTitle}>Contact Us</Text>
            <Text style={styles.policyText}>
              If you have any questions about this Privacy Policy, please contact us at 
              privacy@company.com or through our support channels.
            </Text>
            <View style={styles.contactInfo}>
              <View style={styles.contactItem}>
                <FA6 name="envelope" size={16} color="#6366F1" />
                <Text style={styles.contactText}>privacy@company.com</Text>
              </View>
              <View style={styles.contactItem}>
                <FA6 name="phone" size={16} color="#6366F1" />
                <Text style={styles.contactText}>+1 (555) 123-4567</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default PrivacyPolicyModal;
