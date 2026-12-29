import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
  RefreshControl, Vibration
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

import api from '../services/apiService';
import { COLORS as C } from '../config/theme';

const money = value =>
  Number(value || 0).toLocaleString('vi-VN') + ' đ';

const getError = error =>
  error.response?.data?.message ||
  error.message ||
  'Không thể kết nối máy chủ';

const statuses = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy'
};

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

  const parsed = new Date(date + 'T00:00:00Z');

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
}

function Page({ title, navigation, children }) {
  return (
    <SafeAreaView style={s.page}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={C.primary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>{title}</Text>
      </View>
      {children}
    </SafeAreaView>
  );
}

function Button({ title, onPress, danger, disabled }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        s.button,
        danger && { backgroundColor: C.danger },
        disabled && { opacity: 0.5 }
      ]}
    >
      <Text style={[s.buttonText, danger && { color: C.white }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Input(props) {
  return (
    <TextInput
      placeholderTextColor={C.muted}
      style={s.input}
      {...props}
    />
  );
}

function Loading() {
  return (
    <ActivityIndicator
      size="large"
      color={C.primary}
      style={{ marginTop: 50 }}
    />
  );
}

function Empty({ message, retry }) {
  return (
    <View style={s.empty}>
      <Ionicons
        name="information-circle-outline"
        size={48}
        color={C.muted}
      />
      <Text style={s.muted}>{message}</Text>

      {retry && (
        <Button title="THỬ LẠI" onPress={retry} />
      )}
    </View>
  );
}

// =====================================
// MÀN HÌNH ĐẶT SÂN VÀ ĐỔI LỊCH
// =====================================

export function BookingScreen({ navigation, route }) {
  const court = route.params?.court || {};
  const existing = route.params?.booking;

  const courtId =
    court._id || existing?.courtId?._id || existing?.courtId;

  const [date, setDate] = useState(
    existing?.bookingDate?.slice(0, 10) || today()
  );

  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState(existing?.note || '');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  async function loadSlots() {
    if (!courtId || !validDate(date) || date < today()) {
      Alert.alert('Thông báo', 'Nhập ngày hợp lệ theo YYYY-MM-DD');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSelected(null);
      setSlots([]);
      setSearched(true);

      const response = await api.get(
        `/courts/${courtId}/availability`,
        { params: { date } }
      );

      const data = response.data.data || [];
      const oldSlot = existing?.timeSlotId?._id || existing?.timeSlotId;

      setSlots(data.filter(slot =>
        slot.available === true ||
        (
          slot.status === 'booked' &&
          existing?.bookingDate?.slice(0, 10) === date &&
          String(oldSlot) === String(slot._id)
        )
      ));
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  async function saveBooking() {
    if (!selected) {
      Alert.alert('Thông báo', 'Hãy chọn khung giờ');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        courtId,
        timeSlotId: selected._id,
        bookingDate: date,
        note: note.trim()
      };

      if (existing) {
        await api.put(`/bookings/${existing._id}`, payload);
      } else {
        await api.post('/bookings', payload);
      }

      Vibration.vibrate(150);

      Alert.alert(
        'Thành công',
        existing ? 'Đã đổi lịch đặt sân' : 'Đặt sân thành công!',
        [
          {
            text: 'Đồng ý',
            onPress: () => navigation.navigate('Bookings')
          }
        ]
      );
    } catch (err) {
      Alert.alert('Không thể đặt sân', getError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page
      title={existing ? 'ĐỔI LỊCH' : 'ĐẶT SÂN'}
      navigation={navigation}
    >
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.hero}>
          <Ionicons name="football-outline" size={60} color={C.primary} />
          <Text style={s.big}>
            {court.name || existing?.courtId?.name || 'Sân thể thao'}
          </Text>
          <Text style={s.muted}>Đặt lịch SPORT ARENA</Text>
        </View>

        <Text style={s.label}>NGÀY ĐẶT SÂN</Text>

        <Input
          value={date}
          placeholder="YYYY-MM-DD"
          editable={!loading && !saving}
          onChangeText={value => {
            setDate(value);
            setSelected(null);
            setSlots([]);
            setSearched(false);
            setError('');
          }}
        />

        <Button
          title="TÌM KHUNG GIỜ TRỐNG"
          onPress={loadSlots}
          disabled={loading || saving}
        />

        <Text style={s.label}>KHUNG GIỜ</Text>

        {loading ? (
          <Loading />
        ) : error ? (
          <Empty message={error} retry={loadSlots} />
        ) : (
          slots.map(slot => (
            <TouchableOpacity
              key={slot._id}
              disabled={saving}
              onPress={() => setSelected(slot)}
              style={[
                s.card,
                selected?._id === slot._id && {
                  borderColor: C.primary,
                  borderWidth: 2
                }
              ]}
            >
              <Text style={s.big}>
                {slot.startTime} - {slot.endTime}
              </Text>
              <Text style={s.green}>{money(slot.price)}</Text>
            </TouchableOpacity>
          ))
        )}

        {!loading && !error && searched && slots.length === 0 &&
          <Empty message="Không có khung giờ trống" />
        }

        <Text style={s.label}>GHI CHÚ</Text>
        <Input
          value={note}
          onChangeText={setNote}
          placeholder="Nhập ghi chú..."
          multiline
        />

        <View style={s.card}>
          <Text style={s.muted}>TỔNG TIỀN ĐẶT SÂN</Text>
          <Text style={s.price}>{money(selected?.price)}</Text>
        </View>

        <Button
          title={
            saving
              ? 'ĐANG XỬ LÝ...'
              : existing ? 'LƯU THAY ĐỔI' : 'XÁC NHẬN ĐẶT SÂN'
          }
          onPress={saveBooking}
          disabled={saving || loading || !selected}
        />
      </ScrollView>
    </Page>
  );
}

// =====================================
// QUẢN LÝ LỊCH ĐẶT
// =====================================

export function BookingsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const user = JSON.parse(
        await SecureStore.getItemAsync('user') || '{}'
      );

      setRole(user.role || 'customer');

      const result = await api.get('/bookings');
      setItems(result.data.data || []);
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function action(item, type) {
    const messages = {
      cancel: 'Bạn có muốn hủy lịch này?',
      confirmed: 'Bạn có muốn xác nhận lịch đặt?',
      completed: 'Bạn xác nhận đã sử dụng xong sân?'
    };

    Alert.alert('Xác nhận', messages[type], [
      { text: 'Quay lại', style: 'cancel' },
      {
        text: 'Đồng ý',
        onPress: async () => {
          try {
            setProcessing(true);

            if (type === 'cancel') {
              await api.delete(`/bookings/${item._id}`);
            } else {
              await api.patch(
                `/bookings/${item._id}/status`,
                { status: type }
              );
            }

            Vibration.vibrate(150);
            Alert.alert('Thành công', 'Đã cập nhật lịch đặt');
            await load();
          } catch (err) {
            Alert.alert('Thao tác thất bại', getError(err));
          } finally {
            setProcessing(false);
          }
        }
      }
    ]);
  }

  return (
    <Page
      title={role === 'admin' ? 'QUẢN LÝ LỊCH ĐẶT' : 'LỊCH ĐẶT CỦA TÔI'}
      navigation={navigation}
    >
      {loading ? (
        <Loading />
      ) : error ? (
        <Empty message={error} retry={load} />
      ) : (
        <ScrollView
          contentContainerStyle={s.content}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={load}
              tintColor={C.primary}
            />
          }
        >
          <View style={s.hero}>
            <Text style={s.muted}>TỔNG LỊCH ĐẶT</Text>
            <Text style={s.price}>{items.length}</Text>
          </View>

          {items.length === 0 &&
            <Empty message="Chưa có lịch đặt sân" />
          }

          {items.map(item => {
            const pending = item.status === 'pending';
            const confirmed = item.status === 'confirmed';
            const completed = item.status === 'completed';

            const date = String(item.bookingDate || '').slice(0, 10);
            const startTime = item.timeSlotId?.startTime;
            const endTime = item.timeSlotId?.endTime;

            const beforeStart =
              startTime &&
              new Date(`${date}T${startTime}:00+07:00`) > new Date();

            const afterEnd =
              endTime &&
              new Date(`${date}T${endTime}:00+07:00`) <= new Date();

            return (
              <View style={s.card} key={item._id}>
                <Text style={s.green}>
                  {statuses[item.status] || item.status}
                </Text>

                <Text style={s.big}>
                  {item.courtId?.name || 'Sân thể thao'}
                </Text>

                <Text style={s.muted}>Mã: {item.bookingCode}</Text>
                <Text style={s.muted}>Ngày đặt: {date}</Text>
                <Text style={s.muted}>
                  Khung giờ: {startTime} - {endTime}
                </Text>

                {role === 'admin' && (
                  <Text style={s.muted}>
                    Khách: {item.userId?.fullname || 'Khách hàng'}
                  </Text>
                )}

                <Text style={s.price}>
                  {money(item.totalPrice)}
                </Text>

                {(pending || confirmed) && beforeStart && (
                  <>
                    <Button
                      title="ĐỔI LỊCH"
                      disabled={processing}
                      onPress={() =>
                        navigation.navigate('Booking', {
                          court: item.courtId,
                          booking: item
                        })
                      }
                    />

                    <Button
                      title="HỦY LỊCH"
                      danger
                      disabled={processing}
                      onPress={() => action(item, 'cancel')}
                    />
                  </>
                )}

                {role === 'admin' && pending && beforeStart && (
                  <Button
                    title="XÁC NHẬN LỊCH ĐẶT"
                    disabled={processing}
                    onPress={() => action(item, 'confirmed')}
                  />
                )}

                {role === 'admin' && confirmed && afterEnd && (
                  <Button
                    title="HOÀN THÀNH LỊCH"
                    disabled={processing}
                    onPress={() => action(item, 'completed')}
                  />
                )}

                {role === 'customer' &&
                  (confirmed || completed) &&
                  afterEnd &&
                  !item.customerConfirmed && (
                    <Button
                      title="XÁC NHẬN ĐÃ SỬ DỤNG"
                      disabled={processing}
                      onPress={() => action(item, 'completed')}
                    />
                  )
                }

                {role === 'customer' &&
                  completed &&
                  item.customerConfirmed && (
                    <Button
                      title="ĐÁNH GIÁ SÂN"
                      onPress={() =>
                        navigation.navigate('Review', { booking: item })
                      }
                    />
                  )
                }
              </View>
            );
          })}
        </ScrollView>
      )}
    </Page>
  );
}

// =====================================
// ĐÁNH GIÁ SÂN
// =====================================

export function ReviewScreen({ navigation, route }) {
  const booking = route.params?.booking || {};
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit() {
    if (!comment.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập nhận xét');
      return;
    }

    try {
      setSaving(true);

      await api.post('/reviews', {
        bookingId: booking._id,
        rating,
        comment: comment.trim()
      });

      Alert.alert('Thành công', 'Cảm ơn bạn đã đánh giá!', [
        { text: 'Đồng ý', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('Không thể đánh giá', getError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page title="ĐÁNH GIÁ SÂN" navigation={navigation}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.hero}>
          <Ionicons name="star" size={65} color="#FBBF24" />

          <Text style={s.big}>Trải nghiệm của bạn?</Text>

          <View style={s.stars}>
            {[1, 2, 3, 4, 5].map(n => (
              <TouchableOpacity key={n} onPress={() => setRating(n)}>
                <Ionicons
                  name={n <= rating ? 'star' : 'star-outline'}
                  color="#FBBF24"
                  size={34}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.green}>{rating}/5 sao</Text>
        </View>

        <Text style={s.label}>NHẬN XÉT</Text>

        <Input
          value={comment}
          onChangeText={setComment}
          placeholder="Chia sẻ trải nghiệm của bạn..."
          multiline
          numberOfLines={5}
          maxLength={1000}
        />

        <Button
          title={saving ? 'ĐANG GỬI...' : 'GỬI ĐÁNH GIÁ'}
          onPress={submit}
          disabled={saving}
        />
      </ScrollView>
    </Page>
  );
}

// =====================================
// HỒ SƠ CÁ NHÂN
// =====================================

export function ProfileScreen({ navigation, onLogout }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/profile');
      const user = response.data.data;

      setName(user.fullname || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      setRole(user.role || '');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function save() {
    if (!name.trim()) {
      Alert.alert('Thông báo', 'Không được bỏ trống họ tên');
      return;
    }

    try {
      setSaving(true);

      const result = await api.put('/profile', {
        fullname: name.trim(),
        phone: phone.trim()
      });

      await SecureStore.setItemAsync(
        'user',
        JSON.stringify(result.data.data)
      );

      Alert.alert('Thành công', 'Đã cập nhật hồ sơ');
    } catch (err) {
      Alert.alert('Lỗi', getError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page title="HỒ SƠ CÁ NHÂN" navigation={navigation}>
      {loading ? (
        <Loading />
      ) : error ? (
        <Empty message={error} retry={load} />
      ) : (
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.hero}>
            <Ionicons
              name="person-circle-outline"
              size={85}
              color={C.primary}
            />

            <Text style={s.big}>{name}</Text>

            <Text style={s.green}>
              {role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
            </Text>
          </View>

          <Text style={s.label}>HỌ VÀ TÊN</Text>
          <Input value={name} onChangeText={setName} />

          <Text style={s.label}>EMAIL</Text>
          <Input value={email} editable={false} />

          <Text style={s.label}>SỐ ĐIỆN THOẠI</Text>
          <Input
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Button
            title={saving ? 'ĐANG LƯU...' : 'LƯU THÔNG TIN'}
            onPress={save}
            disabled={saving}
          />

          <Button
            title="ĐĂNG XUẤT"
            danger
            onPress={() =>
              Alert.alert('Đăng xuất', 'Bạn muốn đăng xuất?', [
                { text: 'Hủy', style: 'cancel' },
                { text: 'Đồng ý', onPress: onLogout }
              ])
            }
          />

          <Text style={s.footer}>SPORT ARENA © 2026</Text>
        </ScrollView>
      )}
    </Page>
  );
}

// =====================================
// GIAO DIỆN
// =====================================

const s = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: C.background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.border
  },
  headerTitle: {
    flex: 1,
    color: C.primary,
    fontSize: 21,
    fontWeight: '900'
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  hero: {
    backgroundColor: C.card,
    padding: 25,
    borderRadius: 24,
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 18,
    gap: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: C.border
  },
  big: {
    color: C.white,
    fontSize: 22,
    fontWeight: 'bold'
  },
  muted: {
    color: C.muted,
    fontSize: 14
  },
  green: {
    color: C.primary,
    fontWeight: 'bold'
  },
  price: {
    color: C.primary,
    fontSize: 25,
    fontWeight: '900'
  },
  label: {
    color: C.white,
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 1,
    marginTop: 15,
    marginBottom: 10
  },
  input: {
    backgroundColor: C.card,
    color: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 17,
    fontSize: 16,
    marginBottom: 15
  },
  button: {
    backgroundColor: C.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 5
  },
  buttonText: {
    color: C.background,
    fontWeight: '900',
    fontSize: 14
  },
  empty: {
    padding: 30,
    alignItems: 'center',
    gap: 15
  },
  stars: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 15
  },
  footer: {
    color: C.muted,
    textAlign: 'center',
    marginTop: 30
  }
});
