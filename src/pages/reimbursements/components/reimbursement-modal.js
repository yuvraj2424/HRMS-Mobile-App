import React, { useState } from 'react';
import {
    View,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import FA6 from '@react-native-vector-icons/fontawesome6'; // for X / Send
import MDI from '@react-native-vector-icons/material-design-icons'; // optional if needed
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles';
import { DatePickerModal } from 'react-native-paper-dates';
import { en, registerTranslation } from 'react-native-paper-dates';
import moment from 'moment';

const SubmitReimbursementModal = ({ visible, onClose, onSubmit }) => {

    if (!visible) return null;

    const [category, setCategory] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [dateIncurred, setDateIncurred] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [open, setOpen] = useState(false);

    const onConfirm = (params) => {
        setOpen(false);
        setDateIncurred(params.date);
    };

    const categories = [
        { id: 'travel', name: 'Travel', icon: '✈️' },
        { id: 'medical', name: 'Medical', icon: '🏥' },
        { id: 'food', name: 'Food', icon: '🍽️' },
        { id: 'accommodation', name: 'Accommodation', icon: '🏨' },
        { id: 'other', name: 'Other', icon: '📋' },
    ];

    const handleSubmit = async () => {
        if (!category || !amount || !description || !dateIncurred) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('category', category);
            formData.append('amount', amount);
            formData.append('description', description);
            formData.append('date_incurred', moment(dateIncurred).format("YYYY/MM/DD"));

            await onSubmit(formData);

            setCategory('');
            setAmount('');
            setDescription('');
            setDateIncurred('');
            onClose();
        } catch (error) {
            console.error('Submit error:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <View style={styles.fullScreenModal}>
            <SafeAreaView style={styles.fullScreenContainer}>
                {/* Header */}
                <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={onClose} style={styles.backButton}>
                        <MDI name={"chevron-left"} size={24} color="#1E293B" />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Submit Reimbursement</Text>
                    <View style={styles.headerSpacer} />
                </View>

                {/* Scrollable Content */}
                <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                    {/* Category */}
                    <View style={styles.formSection}>
                        <Text style={styles.formLabel}>Category</Text>
                        <View style={styles.categoryGrid}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.categoryCard,
                                        category === cat.id && styles.selectedCategory,
                                    ]}
                                    onPress={() => setCategory(cat.id)}
                                >
                                    <Text style={styles.categoryIcon}>{cat.icon}</Text>
                                    <Text
                                        style={[
                                            styles.categoryName,
                                            category === cat.id && styles.selectedCategoryName,
                                        ]}
                                    >
                                        {cat.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Amount */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Amount (₹)</Text>
                        <TextInput
                            mode="outlined"
                            placeholder="Enter amount"
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                            style={styles.input}
                        />
                    </View>

                    {/* Description */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            mode="outlined"
                            placeholder="Describe your expense..."
                            multiline
                            numberOfLines={4}
                             placeholderTextColor="#999"
                            value={description}
                            onChangeText={setDescription}
                            style={styles.textArea}
                        />
                    </View>

                    {/* Date Incurred */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>Date Incurred</Text>
                        <Button
                            mode="outlined"
                            onPress={() => setOpen(true)}
                            style={styles.dateButton}
                        >
                            {dateIncurred
                                ? dateIncurred.toLocaleDateString('en-GB')
                                : 'Select date'}
                        </Button>

                        <DatePickerModal
                            locale="en"
                            mode="single"
                            visible={open}
                            onDismiss={() => setOpen(false)}
                            date={dateIncurred || new Date()}
                            onConfirm={onConfirm}
                        />
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            (!category || !amount || !description || !dateIncurred || isSubmitting) &&
                            styles.submitButtonDisabled,
                        ]}
                        onPress={handleSubmit}
                        disabled={!category || !amount || !description || !dateIncurred || isSubmitting}
                    >
                        <FA6 name="paper-plane" size={18} color="#FFFFFF" />
                        <Text style={styles.submitButtonText}>
                            {isSubmitting ? 'Submitting...' : 'Submit Reimbursement'}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

export default SubmitReimbursementModal;
