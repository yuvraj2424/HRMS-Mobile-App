import React, { useEffect } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import DashboardStack from './dashboard-stack';
import ProfileStack from './profile-stack';
import AttendanceStack from "./attendance-stack";
import LeaveStack from "./leave-stack";
import PayrollStack from "./payroll-stack";
import ReimbursementStack from "./reimbursement-stack";
import CustomDrawerContent from './custom-drawer-content';
import { useAuth } from '../contexts/AuthContext';

const Drawer = createDrawerNavigator();

export default function NavigationDrawer() {

    const { token } = useAuth()

    return (
        <Drawer.Navigator
            screenOptions={{
                headerShown: false,
                // drawerStyle: { backgroundColor: '#fff', width: 260 },
                drawerContentStyle: {
                    margin: 0
                }
            }}

            drawerContent={(props) => <CustomDrawerContent {...props} />}
        >
            <Drawer.Screen name="Dashboard" component={DashboardStack} />
            <Drawer.Screen name="Attendance" component={AttendanceStack} />
            <Drawer.Screen name="Leave" component={LeaveStack} />
            <Drawer.Screen name="Payroll" component={PayrollStack} />
            <Drawer.Screen name="Reimbursement" component={ReimbursementStack} />
            <Drawer.Screen name="Profile" component={ProfileStack} />
        </Drawer.Navigator>
    );
}
