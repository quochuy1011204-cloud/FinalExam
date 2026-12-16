
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/apiService';
import { COLORS } from '../config/theme';

export default function CourtScreen({ navigation }) {
  const [courts, setCourts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadCourts = async () => {
    try {
      setError('');

      const response = await api.get('/courts');

      const result = response.data;

      const items =
        result.data?.courts ||
        result.courts ||
        result.data ||
        result;

      setCourts(Array.isArray(items) ? items : []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách sân'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCourts();
  }, []);

  const refresh = () => {
    setRefreshing(true);
    loadCourts();
  };

  const filteredCourts = courts.filter((item) =>
    String(item.name || item.courtName || '')
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const renderCourt = ({ item }) => {
    const price = item.pricePerHour ?? item.price;

    return (
      <View style={styles.card}>
        <View style={styles.banner}>
          <Ionicons
            name="football-outline"
            size={65}
            color={COLORS.primary}
          />
          <Text style={styles.bannerText}>
            SPORT ARENA
          </Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.courtName}>
            {item.name || item.courtName || 'Sân thể thao'}
          </Text>

          <Text style={styles.type}>
            {item.sportType || item.type || item.sport || 'Thể thao'}
          </Text>

          <Text style={styles.description}>
            {item.description || 'Khám phá và đặt lịch sân thể thao.'}
          </Text>

          <Text style={styles.price}>
            {price != null
              ? Number(price).toLocaleString('vi-VN') + ' đ/giờ'
              : 'Xem giá theo khung giờ'}
          </Text>

          <TouchableOpacity
            style={styles.button}
           onPress={() =>
  navigation.navigate('Booking', {
    court: item
  })
}
          >
            <Text style={styles.buttonText}>
              CHỌN SÂN
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color={COLORS.background}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={25}
            color={COLORS.primary}
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          TÌM SÂN THỂ THAO
        </Text>
      </View>

      <Text style={styles.subtitle}>
        Khám phá sân thể thao phù hợp với bạn.
      </Text>

      <View style={styles.searchBox}>
        <Ionicons
          name="search"
          size={22}
          color={COLORS.muted}
        />

        <TextInput
          style={styles.input}
          placeholder="Tìm kiếm tên sân..."
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={setSearch}
        />

        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons
              name="close-circle"
              size={22}
              color={COLORS.muted}
            />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: 50 }}
        />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.error}>{error}</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setLoading(true);
              loadCourts();
            }}
          >
            <Text style={styles.buttonText}>
              THỬ LẠI
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.count}>
            Tìm thấy {filteredCourts.length} sân
          </Text>

          <FlatList
            data={filteredCourts}
            renderItem={renderCourt}
            keyExtractor={(item, index) =>
              String(item._id || item.id || index)
            }
            contentContainerStyle={{
              padding: 20,
              paddingTop: 10,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={COLORS.primary}
                colors={[COLORS.secondary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name="football-outline"
                  size={60}
                  color={COLORS.muted}
                />
                <Text style={styles.subtitle}>
                  Không tìm thấy sân thể thao
                </Text>
              </View>
            }
          />
        </>
      )}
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
    gap: 15,
  },
  title: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.muted,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: 15,
  },
  count: {
    color: COLORS.muted,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 5,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  banner: {
    height: 150,
    backgroundColor: '#173C23',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerText: {
    color: COLORS.primary,
    letterSpacing: 5,
    fontWeight: '900',
    marginTop: 12,
  },
  cardContent: {
    padding: 18,
  },
  courtName: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: 'bold',
  },
  type: {
    color: COLORS.secondary,
    marginTop: 7,
    fontWeight: 'bold',
  },
  description: {
    color: COLORS.muted,
    marginTop: 10,
    lineHeight: 20,
  },
  price: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '900',
    marginVertical: 16,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  buttonText: {
    color: COLORS.background,
    fontWeight: '900',
  },
  empty: {
    alignItems: 'center',
    padding: 30,
    gap: 20,
  },
  error: {
    color: COLORS.danger,
    textAlign: 'center',
  },
});
