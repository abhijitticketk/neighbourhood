import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { COLORS } from '../constants/colors';

import HomeScreen from '../screens/Home/HomeScreen';
import PostDetailScreen from '../screens/Home/PostDetailScreen';
import CreatePostScreen from '../screens/Home/CreatePostScreen';

import MarketplaceScreen from '../screens/Marketplace/MarketplaceScreen';
import ListingDetailScreen from '../screens/Marketplace/ListingDetailScreen';
import CreateListingScreen from '../screens/Marketplace/CreateListingScreen';

import ServicesScreen from '../screens/Services/ServicesScreen';
import ServiceDetailScreen from '../screens/Services/ServiceDetailScreen';

import SearchScreen from '../screens/Search/SearchScreen';
import NotificationsScreen from '../screens/Notifications/NotificationsScreen';

import ConversationsScreen from '../screens/Chat/ConversationsScreen';
import ChatScreen from '../screens/Chat/ChatScreen';

import ProfileScreen from '../screens/Profile/ProfileScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabIcon = (emoji) => ({ color }) =>
  <Text style={{ fontSize: 20, opacity: color === COLORS.primary ? 1 : 0.5 }}>{emoji}</Text>;

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Feed" component={HomeScreen} options={{ title: 'Neighbourhood' }} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: 'Post' }} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ title: 'New Post' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    </Stack.Navigator>
  );
}

function MarketplaceStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Listings" component={MarketplaceScreen} options={{ title: 'Marketplace' }} />
      <Stack.Screen name="ListingDetail" component={ListingDetailScreen} options={{ title: 'Listing' }} />
      <Stack.Screen name="CreateListing" component={CreateListingScreen} options={{ title: 'Sell Something' }} />
    </Stack.Navigator>
  );
}

function ServicesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ServicesList" component={ServicesScreen} options={{ title: 'Services' }} />
      <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} options={{ title: 'Service' }} />
    </Stack.Navigator>
  );
}

function ChatStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Conversations" component={ConversationsScreen} options={{ title: 'Messages' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MyProfile" component={ProfileScreen} options={{ title: 'Profile' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Stack.Navigator>
  );
}

export default function MainNavigator() {
  const unreadCount = useSelector((s) => s.notifications.unreadCount);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { borderTopColor: COLORS.border },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{ tabBarIcon: tabIcon('🏠'), tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Marketplace"
        component={MarketplaceStack}
        options={{ tabBarIcon: tabIcon('🛍️'), tabBarLabel: 'Market' }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ tabBarIcon: tabIcon('🔍'), tabBarLabel: 'Search', headerShown: true, title: 'Search' }}
      />
      <Tab.Screen
        name="Messages"
        component={ChatStack}
        options={{ tabBarIcon: tabIcon('💬'), tabBarLabel: 'Chat' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{ tabBarIcon: tabIcon('👤'), tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
