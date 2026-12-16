
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../config/theme';

const categories = [
  { id: 1, name: 'Bóng đá', icon: '⚽' },
  { id: 2, name: 'Cầu lông', icon: '🏸' },
  { id: 3, name: 'Tennis', icon: '🎾' },
  { id: 4, name: 'Bóng rổ', icon: '🏀' },
];

const features = [
  {
    name: 'Lịch đặt sân',
    description: 'Quản lý lịch đặt của bạn',
    icon: 'calendar-outline',
    screen: 'Bookings',
  },
  {
    name: 'Tìm sân thể thao',
    description: 'Khám phá sân phù hợp',
    icon: 'search-outline',
    screen: 'Courts',
  },
  {
    name: 'Hồ sơ cá nhân',
    description: 'Thông tin tài khoản',
    icon: 'person-outline',
    screen: 'Profile',
  },
];

export default function HomeScreen({ navigation, onLogout }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await SecureStore.getItemAsync('user');

        if (data) {
          setUser(JSON.parse(data));
        }
      } catch (error) {
        console.log(error.message);
      }
    };

    loadUser();
  }, []);

  const openScreen = (screen) => {
    if (navigation) {
      navigation.navigate(screen);
    } else {
      Alert.alert(
        'SPORT ARENA',
        'Chức năng sẽ được hoàn thiện ở bước tiếp theo.'
      );
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có muốn đăng xuất khỏi ứng dụng?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Ionicons
            name="trophy"
            size={28}
            color={COLORS.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>SPORT ARENA</Text>
          <Text style={styles.slogan}>
            PLAY HARD • BOOK SMART
          </Text>
        </View>

        <TouchableOpacity onPress={handleLogout}>
          <Ionicons
            name="log-out-outline"
            size={28}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.heading}>
          Xin chào, {user?.fullName || user?.fullname || user?.name || 'người chơi'}! 👋
        </Text>

        <Text style={styles.subtitle}>
          Hôm nay bạn muốn chơi môn gì?
        </Text>

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>
            SPORT ARENA / 2026
          </Text>

          <Ionicons
            name="trophy-outline"
            size={65}
            color={COLORS.primary}
          />

          <Text style={styles.heroTitle}>
            SẴN SÀNG RA SÂN?
          </Text>

          <Text style={styles.heroDescription}>
            Đặt sân dễ dàng. Trải nghiệm hết mình.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => openScreen('Courts')}
          >
            <Text style={styles.primaryButtonText}>
              ĐẶT SÂN NGAY
            </Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={COLORS.background}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>
          Danh mục thể thao
        </Text>

        <View style={styles.categoryRow}>
          {categories.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.category}
              onPress={() => openScreen('Courts')}
            >
              <Text style={styles.categoryIcon}>
                {item.icon}
              </Text>
              <Text style={styles.categoryText}>
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>
          Tiện ích của bạn
        </Text>

        {features.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.feature}
            onPress={() => openScreen(item.screen)}
          >
            <View style={styles.featureIcon}>
              <Ionicons
                name={item.icon}
                size={25}
                color={COLORS.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>
                {item.name}
              </Text>
              <Text style={styles.featureDescription}>
                {item.description}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.muted}
            />
          </TouchableOpacity>
        ))}

        <Text style={styles.footer}>
          SPORT ARENA © 2026
        </Text>
      </ScrollView>

      <View style={styles.bottomBar}>
        {[
          { name: 'Trang chủ', icon: 'home', screen: 'Home' },
          { name: 'Tìm sân', icon: 'search-outline', screen: 'Courts' },
          { name: 'Lịch đặt', icon: 'calendar-outline', screen: 'Bookings' },
          { name: 'Cá nhân', icon: 'person-outline', screen: 'Profile' },
        ].map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.tab}
            onPress={() => {
              if (item.screen !== 'Home') {
                openScreen(item.screen);
              }
            }}
          >
            <Ionicons
              name={item.icon}
              size={23}
              color={
                item.screen === 'Home'
                  ? COLORS.primary
                  : COLORS.muted
              }
            />
            <Text
              style={{
                fontSize: 10,
                marginTop: 5,
                color:
                  item.screen === 'Home'
                    ? COLORS.primary
                    : COLORS.muted,
              }}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brand: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  slogan: {
    fontSize: 9,
    color: COLORS.muted,
    letterSpacing: 1,
    marginTop: 3,
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  subtitle: {
    color: COLORS.muted,
    marginTop: 7,
    marginBottom: 23,
  },
  hero: {
    backgroundColor: COLORS.card,
    padding: 23,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  heroLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: '900',
  },
  heroDescription: {
    color: COLORS.muted,
    lineHeight: 22,
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginTop: 5,
  },
  primaryButtonText: {
    color: COLORS.background,
    fontWeight: '900',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: 'bold',
    marginTop: 27,
    marginBottom: 15,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  category: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryText: {
    color: COLORS.white,
    fontSize: 11,
    marginTop: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 15,
    gap: 12,
    marginBottom: 12,
  },
  featureIcon: {
    width: 45,
    height: 45,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  featureDescription: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 20,
  },
  bottomBar: {
    flexDirection: 'row',
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
});
