import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Leave from '../pages/leave';
import Reimbursements from '../pages/reimbursements';

const Stack = createNativeStackNavigator();

function ReimbursementStack() { 
  return (
    <Stack.Navigator screenOptions={{
      headerShown:false
    }}>
      <Stack.Screen name="leave" component={Reimbursements} />
    </Stack.Navigator>
  );
}

export default ReimbursementStack