import { View } from "react-native";
import { Text } from "react-native-paper";
import styles from "../styles";

const StatsCard = ({ icon: Icon, label, value, color, bgColor }) => (
  <View style={[styles.statsCard, { backgroundColor: bgColor }]}>
    <View style={[styles.statsIcon, { backgroundColor: color + '20' }]}>
      <Icon size={20} color={color} />
    </View>
    <Text style={[styles.statsValue, { color }]}>{value}</Text>
    <Text style={styles.statsLabel}>{label}</Text>
  </View>
);

export default StatsCard