import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import FoodLogScreen from '../screens/FoodLogScreen';
import WeightScreen from '../screens/WeightScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontWeight: '700', color: '#880E4F' },
        headerShadowVisible: false,
        tabBarActiveTintColor: '#EC407A',
        tabBarInactiveTintColor: '#F48FB1',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#F8BBD9',
          backgroundColor: '#fff',
          elevation: 0,
          shadowColor: '#EC407A',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
      }}
    >
      <Tab.Screen
        name="FoodLog"
        component={FoodLogScreen}
        options={{
          title: 'Food Log',
          tabBarLabel: 'Food',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>🍽</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Weight"
        component={WeightScreen}
        options={{
          title: 'Weight',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>⚖️</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
