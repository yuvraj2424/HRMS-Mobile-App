import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import FA6 from '@react-native-vector-icons/fontawesome6';
import MDI from '@react-native-vector-icons/material-design-icons';
import { useAuth } from '../../contexts/AuthContext';
import styles from "./styles"

export default function Login() {
  const { login } = useAuth();
  const navigation = useNavigation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setIsLoading(true);

    try {
      const result = await login(email, password);
      console.log("result; ",result)
      if (!result.success) {
        Alert.alert('Login Failed', result.message || 'Invalid credentials');
      }
        return
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#667eea" />

        <View style={styles.content}>
          {/* Logo and Header */}
          <View style={styles.header}>
            <Text style={styles.title}>HRMS</Text>
            <Text style={styles.subtitle}>Employee Self-Service</Text>
            <Text style={styles.description}>
              Access your payroll, leave balance, and submit reimbursements securely
            </Text>
          </View>

          {/* Login Form */}
          <View style={styles.form}>
            {/* Email Field */}
            <View style={styles.inputContainer}>
              <View style={styles.inputIcon}>
                <FA6 name="envelope" size={20} color="#667eea" />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Field */}
            <View style={styles.inputContainer}>
              <View style={styles.inputIcon}>
                <MDI name="lock" size={20} color="#667eea" />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <MDI name="eye-off" size={20} color="#667eea" />
                ) : (
                  <MDI name="eye" size={20} color="#667eea" />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <LinearGradient
              colors={['#ff6b6b', '#ee5a24']}
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            >
              <TouchableOpacity
                style={styles.loginButtonInner}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading ? 'Signing In…' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* Security Notice */}
          <View style={styles.securityNotice}>
            <MDI name="shield" size={16} color="#00d2d3" />
            <Text style={styles.securityText}>
              Your data is protected with enterprise-grade security
            </Text>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>© 2024 HRMS Mobile App</Text>
            <Text style={styles.versionText}>Version 1.0.0</Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
