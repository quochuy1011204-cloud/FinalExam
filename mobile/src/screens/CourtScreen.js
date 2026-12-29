import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, ScrollView, StyleSheet,
  ActivityIndicator, RefreshControl
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/apiService';
import { COLORS as C } from '../config/theme';

const categories = [
  { name: 'Tất cả', value: 'all' },
  { name: 'Bóng đá', value: 'football' },
  { name: 'Cầu lông', value: 'badminton' },
  { name: 'Tennis', value: 'tennis' },
  { name: 'Pickleball', value: 'pickleball' }
];

const sportNames = {
  football: 'Bóng đá',
  badminton: 'Cầu lông',
  tennis: 'Tennis',
  pickleball: 'Pickleball'
};

export default function CourtScreen({ navigation, route }) {
  const [courts, setCourts] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState(route.params?.sportType || 'all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');

      const response = await api.get('/courts');

      setCourts(
        Array.isArray(response.data.data) ? response.data.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách sân. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setType(route.params?.sportType || 'all');
  }, [route.params?.sportType]);

  const keyword = search.trim().toLowerCase();

  const filtered = courts.filter(item => {
    const matchesType = type === 'all' || item.sportType === type;

    const matchesSearch = [
      item.name,
      item.code,
      item.location
    ].some(value =>
      String(value || '').toLowerCase().includes(keyword)
    );

    return matchesType && matchesSearch && item.status === 'active';
  });

  function renderCourt({ item }) {
    return (
      <View style={s.card}>
        <View style={s.banner}>
          <Ionicons
            name={
              item.sportType === 'football'
                ? 'football-outline'
                : 'trophy-outline'
            }
            size={62}
            color={C.primary}
          />
          <Text style={s.bannerText}>SPORT ARENA</Text>
        </View>

        <View style={s.cardContent}>
          <Text style={s.courtName}>{item.name}</Text>

          <Text style={s.type}>
            {sportNames[item.sportType] || 'Thể thao'}
          </Text>

          <Text style={s.description}>
            📍 {item.location || 'Chưa cập nhật địa chỉ'}
          </Text>

          <Text style={s.description}>
            Sức chứa: {item.capacity} người
          </Text>

          <Text style={s.description}>
            {item.description || 'Khám phá và đặt lịch sân thể thao'}
          </Text>

          <Text style={s.price}>Xem giá theo khung giờ</Text>

          <TouchableOpacity
            style={s.button}
            onPress={() =>
              navigation.navigate('Booking', { court: item })
            }
          >
            <Text style={s.buttonText}>CHỌN SÂN</Text>
            <Ionicons name="arrow-forward" size={20} color={C.background} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={C.primary} />
        </TouchableOpacity>

        <Text style={s.title}>TÌM SÂN THỂ THAO</Text>
      </View>

      <View style={s.searchBox}>
        <Ionicons name="search" size={22} color={C.muted} />

        <TextInput
          style={s.input}
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm sân, mã sân, địa chỉ..."
          placeholderTextColor={C.muted}
        />

        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={22} color={C.muted} />
          </TouchableOpacity>
        )}
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filters}
        >
          {categories.map(item => (
            <TouchableOpacity
              key={item.value}
              onPress={() => setType(item.value)}
              style={[
                s.filter,
                type === item.value && s.activeFilter
              ]}
            >
              <Text
                style={[
                  s.filterText,
                  type === item.value && { color: C.background }
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={C.primary}
          style={{ marginTop: 50 }}
        />
      ) : error ? (
        <View style={s.empty}>
          <Text style={s.description}>{error}</Text>

          <TouchableOpacity
            style={s.button}
            onPress={() => {
              setLoading(true);
              load();
            }}
          >
            <Text style={s.buttonText}>THỬ LẠI</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={s.count}>Tìm thấy {filtered.length} sân</Text>

          <FlatList
            data={filtered}
            renderItem={renderCourt}
            keyExtractor={item => String(item._id)}
            contentContainerStyle={{ padding: 20 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                tintColor={C.primary}
                onRefresh={() => {
                  setRefreshing(true);
                  load();
                }}
              />
            }
            ListEmptyComponent={
              <View style={s.empty}>
                <Ionicons
                  name="football-outline"
                  size={60}
                  color={C.muted}
                />
                <Text style={s.description}>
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

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 15
  },
  title: {
    color: C.primary,
    fontSize: 22,
    fontWeight: '900'
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: C.border
  },
  input: {
    flex: 1,
    color: C.white,
    fontSize: 15
  },
  filters: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 8
  },
  filter: {
    backgroundColor: C.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20
  },
  activeFilter: {
    backgroundColor: C.primary
  },
  filterText: {
    color: C.white,
    fontWeight: 'bold'
  },
  count: {
    color: C.muted,
    paddingHorizontal: 20
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border
  },
  banner: {
    height: 145,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center'
  },
  bannerText: {
    color: C.primary,
    fontWeight: '900',
    marginTop: 10,
    letterSpacing: 2
  },
  cardContent: {
    padding: 18,
    gap: 10
  },
  courtName: {
    color: C.white,
    fontSize: 22,
    fontWeight: 'bold'
  },
  type: {
    color: C.primary,
    fontWeight: 'bold'
  },
  description: {
    color: C.muted,
    fontSize: 14,
    lineHeight: 22
  },
  price: {
    color: C.primary,
    fontWeight: 'bold',
    fontSize: 16
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.primary,
    borderRadius: 12,
    padding: 16,
    gap: 10
  },
  buttonText: {
    color: C.background,
    fontWeight: '900'
  },
  empty: {
    padding: 40,
    alignItems: 'center',
    gap: 15
  }
});
