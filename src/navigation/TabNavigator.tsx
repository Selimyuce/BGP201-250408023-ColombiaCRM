import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import { COLORS } from '../constants/theme';
import TasksScreen from '../screens/TasksScreen';
import ShiftsScreen from '../screens/ShiftsScreen';
import StockScreen from '../screens/StockScreen';
import OperationsScreen from '../screens/OperationsScreen';
import GuideScreen from '../screens/GuideScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: COLORS.white,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: {
          fontSize: 10,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'checkbox-outline';
          if (route.name === 'Tasks') iconName = 'checkbox-outline';
          else if (route.name === 'Shifts') iconName = 'calendar-outline';
          else if (route.name === 'Stock') iconName = 'cube-outline';
          else if (route.name === 'Operations') iconName = 'clipboard-outline';
          else if (route.name === 'Guide') iconName = 'book-outline';
          else if (route.name === 'Analytics') iconName = 'bar-chart-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Tasks" component={TasksScreen} options={{ title: 'Görevler' }} />
      <Tab.Screen name="Shifts" component={ShiftsScreen} options={{ title: 'Shift' }} />
      <Tab.Screen name="Stock" component={StockScreen} options={{ title: 'Stok' }} />
      <Tab.Screen name="Operations" component={OperationsScreen} options={{ title: 'Operasyon' }} />
      <Tab.Screen name="Guide" component={GuideScreen} options={{ title: 'Reçete' }} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analiz' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}