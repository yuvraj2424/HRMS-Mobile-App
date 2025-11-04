import { View } from "react-native";
import { Text } from "react-native-paper";
import styles from "../styles";

const SummaryItem = ({ label, amount, type = 'default' }) => (
  <View style={styles.summaryItem}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={[
      styles.summaryAmount,
      type === 'deduction' && styles.deductionAmount,
      type === 'net' && styles.netAmount
    ]}>
      {type === 'deduction' ? '-' : ''}₹{amount}
    </Text>
  </View>
);

export default SummaryItem
