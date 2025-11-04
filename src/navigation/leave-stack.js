import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Leave from '../pages/leave';

const Stack = createNativeStackNavigator();

function LeaveStack() { 
  return (
    <Stack.Navigator screenOptions={{
      headerShown:false
    }}>
      <Stack.Screen name="leave" component={Leave} />
    </Stack.Navigator>
  );
}

export default LeaveStack