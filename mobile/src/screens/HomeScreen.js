import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS as C } from '../config/theme';

const categories = [
  { name: 'Bóng đá', icon: '⚽', type: 'football' },
  { name: 'Cầu lông', icon: '🏸', type: 'badminton' },
  { name: 'Tennis', icon: '🎾', type: 'tennis' },
  { name: 'Pickleball', icon: '🏓', type: 'pickleball' }
];

const features = [
  {
    name: 'Lịch đặt sân',
    description: 'Quản lý lịch đặt của bạn',
    icon: 'calendar-outline',
    screen: 'Bookings'
  },
  {
    name: 'Tìm sân thể thao',
    description: 'Khám phá sân phù hợp',
    icon: 'search-outline',
    screen: 'Courts'
  },
  {
    name: 'Hồ sơ cá nhân',
    description: 'Thông tin tài khoản',
    icon: 'person-outline',
    screen: 'Profile'
  }
];

export default function HomeScreen({ navigation, onLogout }) {
  const [user, setUser] = useState(null);

  useFocusEffect(
    useCallback(() => {
      async function loadUser() {
        try {
          const data = await SecureStore.getItemAsync('user');
          if (data) setUser(JSON.parse(data));
        } catch (error) {
          console.log(error.message);
        }
      }

      loadUser();
    }, [])
  );

  function logout() {
    Alert.alert('Đăng xuất', 'Bạn muốn đăng xuất khỏi ứng dụng?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: onLogout }
    ]);
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <View style={s.logo}>
          <Ionicons name="trophy" size={28} color={C.primary} />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={s.brand}>SPORT ARENA</Text>
          <Text style={s.slogan}>PLAY HARD • BOOK SMART</Text>
        </View>

        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={28} color={C.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.heading}>
          Xin chào, {user?.fullname || 'người chơi'}! 👋
        </Text>

        <Text style={s.subtitle}>
          Hôm nay bạn muốn chơi môn gì?
        </Text>

        <View style={s.hero}>
          <Text style={s.heroLabel}>SPORT ARENA / 2026</Text>

          <Ionicons name="trophy-outline" size={65} color={C.primary} />

          <Text style={s.heroTitle}>SẴN SÀNG RA SÂN?</Text>

          <Text style={s.subtitle}>
            Đặt sân dễ dàng. Trải nghiệm hết mình.
          </Text>

          <TouchableOpacity
            style={s.primaryButton}
            onPress={() =>
              navigation.navigate('Courts', { sportType: 'all' })
            }
          >
            <Text style={s.primaryText}>ĐẶT SÂN NGAY</Text>

            <Ionicons name="arrow-forward" size={20} color={C.background} />
          </TouchableOpacity>
        </View>

        <Text style={s.sectionTitle}>Danh mục thể thao</Text>

        <View style={s.categoryRow}>
          {categories.map(item => (
            <TouchableOpacity
              key={item.type}
              style={s.category}
              onPress={() =>
                navigation.navigate('Courts', { sportType: item.type })
              }
            >
              <Text style={s.categoryIcon}>{item.icon}</Text>
              <Text style={s.categoryText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.sectionTitle}>Tiện ích của bạn</Text>

        {features.map(item => (
          <TouchableOpacity
            key={item.screen}
            style={s.feature}
            onPress={() =>
              navigation.navigate(item.screen, item.screen === 'Courts'
                ? { sportType: 'all' }
                : undefined)
            }
          >
            <View style={s.featureIcon}>
              <Ionicons name={item.icon} size={25} color={C.primary} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={s.featureTitle}>{item.name}</Text>
              <Text style={s.featureDescription}>
                {item.description}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={C.muted}
            />
          </TouchableOpacity>
        ))}

        <Text style={s.footer}>SPORT ARENA © 2026</Text>
      </ScrollView>

      <View style={s.bottomBar}>
        {[
          { name: 'Trang chủ', icon: 'home', screen: 'Home' },
          { name: 'Tìm sân', icon: 'search-outline', screen: 'Courts' },
          { name: 'Lịch đặt', icon: 'calendar-outline', screen: 'Bookings' },
          { name: 'Cá nhân', icon: 'person-outline', screen: 'Profile' }
        ].map(item => (
          <TouchableOpacity
            key={item.screen}
            style={s.tab}
            onPress={() => {
              if (item.screen !== 'Home') {
                navigation.navigate(
                  item.screen,
                  item.screen === 'Courts' ? { sportType: 'all' } : undefined
                );
              }
            }}
          >
            <Ionicons
              name={item.icon}
              size={23}
              color={item.screen === 'Home' ? C.primary : C.muted}
            />
            <Text style={s.tabText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.card,
    justifyContent: 'center',
    alignItems: 'center'
  },
  brand: {
    fontSize: 22,
    fontWeight: '900',
    color: C.primary
  },
  slogan: {
    fontSize: 9,
    color: C.muted,
    marginTop: 3
  },
  content: {
    padding: 20,
    paddingBottom: 30
  },
  heading: {
    fontSize: 24,
    color: C.white,
    fontWeight: 'bold'
  },
  subtitle: {
    color: C.muted,
    marginTop: 7,
    marginBottom: 18
  },
  hero: {
    backgroundColor: C.card,
    padding: 23,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
    gap: 12
  },
  heroLabel: {
    color: C.primary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2
  },
  heroTitle: {
    color: C.white,
    fontSize: 29,
    fontWeight: '900'
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.primary,
    padding: 16,
    borderRadius: 12,
    gap: 12
  },
  primaryText: {
    color: C.background,
    fontWeight: '900'
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: C.white,
    marginTop: 27,
    marginBottom: 15
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8
  },
  category: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center'
  },
  categoryIcon: {
    fontSize: 28
  },
  categoryText: {
    color: C.white,
    fontSize: 11,
    marginTop: 8
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    padding: 14,
    borderRadius: 15,
    gap: 12,
    marginBottom: 12
  },
  featureIcon: {
    width: 45,
    height: 45,
    backgroundColor: C.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  featureTitle: {
    color: C.white,
    fontSize: 16,
    fontWeight: 'bold'
  },
  featureDescription: {
    color: C.muted,
    fontSize: 12,
    marginTop: 5
  },
  footer: {
    color: C.muted,
    textAlign: 'center',
    marginTop: 20
  },
  bottomBar: {
    flexDirection: 'row',
    paddingVertical: 12,
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.border
  },
  tab: {
    flex: 1,
    alignItems: 'center'
  },
  tabText: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5
  }
});
