import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Leave from '../pages/leave';
import Payroll from '../pages/payroll';

const Stack = createNativeStackNavigator();

function PayrollStack() { 
  return (
    <Stack.Navigator screenOptions={{
      headerShown:false
    }}>
      <Stack.Screen name="Payroll" component={Payroll} />
    </Stack.Navigator>
  );
}

export default PayrollStack