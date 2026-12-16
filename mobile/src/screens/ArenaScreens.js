
import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
  ActivityIndicator, RefreshControl
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

import api from '../services/apiService';
import { COLORS as C } from '../config/theme';

const getData = (response) =>
  response.data?.data ?? response.data;

const getList = (response, key) => {
  const data = getData(response);
  const list = data?.[key] ?? data;
  return Array.isArray(list) ? list : [];
};

const getError = (error) =>
  error.response?.data?.message ||
  error.message ||
  'Không thể kết nối máy chủ';

const money = value =>
  Number(value || 0).toLocaleString('vi-VN') + ' đ';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const statuses = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  checked_in: 'Đã sử dụng',
  approved: 'Đã duyệt'
};

function Page({ title, navigation, children }) {
  return (
    <SafeAreaView style={s.page}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={C.primary}/>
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
      disabled={disabled}
      onPress={onPress}
      style={[
        s.button,
        danger && { backgroundColor: C.danger },
        disabled && { opacity: 0.5 }
      ]}
    >
      <Text style={[
        s.buttonText,
        danger && { color: C.white }
      ]}>{title}</Text>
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
      <Ionicons name="information-circle-outline"
        size={45} color={C.muted}/>
      <Text style={s.muted}>{message}</Text>
      {retry && <Button title="THỬ LẠI" onPress={retry}/>}
    </View>
  );
}

// MÀN HÌNH ĐẶT SÂN VÀ ĐỔI LỊCH

export function BookingScreen({ navigation, route }) {
  const court = route.params?.court || {};
  const existing = route.params?.booking;
  const courtId = court._id || court.id ||
    existing?.courtId?._id || existing?.courtId;

  const [date, setDate] = useState(
    existing?.bookingDate?.slice(0,10) || today()
  );
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState(existing?.note || '');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searched, setSearched] = useState(false);

  async function loadSlots() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        date < today()) {
      Alert.alert('Thông báo',
        'Nhập ngày hợp lệ theo YYYY-MM-DD');
      return;
    }

    try {
      setLoading(true);
      setSelected(null);
      setSlots([]);
      setSearched(true);

      const response = await api.get(
        `/courts/${courtId}/availability`,
        { params: { date } }
      );

      const data = getData(response);
      const items = data?.availableSlots ??
        data?.timeSlots ?? data?.slots ?? data;

      setSlots(Array.isArray(items)
        ? items.filter(x =>
            x.available !== false &&
            x.isAvailable !== false &&
            x.active !== false &&
            x.booked !== true &&
            x.isBooked !== true)
        : []);

    } catch (error) {
      Alert.alert('Lỗi', getError(error));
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
        timeSlotId: selected.timeSlotId?._id ||
          selected.timeSlotId || selected._id || selected.id,
        bookingDate: date,
        note: note.trim()
      };

      const response = existing
        ? await api.put(`/bookings/${existing._id}`, payload)
        : await api.post('/bookings', payload);

      if (response.data?.success === false) {
        throw new Error(response.data.message);
      }

      Alert.alert('Thành công',
        existing ? 'Đã cập nhật lịch' : 'Đặt sân thành công');

      navigation.navigate('Bookings');

    } catch (error) {
      Alert.alert('Không thể đặt sân', getError(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page title={existing ? 'ĐỔI LỊCH' : 'ĐẶT SÂN'}
      navigation={navigation}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.hero}>
          <Ionicons name="football-outline"
            size={55} color={C.primary}/>
          <Text style={s.big}>
            {court.name || court.courtName ||
              existing?.courtId?.name || 'Sân thể thao'}
          </Text>
          <Text style={s.muted}>Đặt lịch SPORT ARENA</Text>
        </View>

        <Text style={s.label}>NGÀY ĐẶT SÂN</Text>

        <Input
          value={date}
          placeholder="YYYY-MM-DD"
          onChangeText={value => {
            setDate(value);
            setSelected(null);
            setSlots([]);
            setSearched(false);
          }}
        />

        <Button title="TÌM KHUNG GIỜ TRỐNG"
          onPress={loadSlots} disabled={loading}/>

        <Text style={s.label}>KHUNG GIỜ</Text>

        {loading ? <Loading/> :
          slots.map((slot, index) => (
            <TouchableOpacity
              key={String(slot._id || slot.id || index)}
              onPress={() => setSelected(slot)}
              style={[
                s.card,
                selected === slot &&
                { borderColor: C.primary, borderWidth: 2 }
              ]}
            >
              <Text style={s.big}>
                {slot.startTime || slot.timeSlotId?.startTime}
                {' - '}
                {slot.endTime || slot.timeSlotId?.endTime}
              </Text>
              <Text style={s.green}>
                {money(slot.price ?? slot.timeSlotId?.price)}
              </Text>
            </TouchableOpacity>
          ))
        }

        {!loading && searched && slots.length === 0 &&
          <Empty message="Không có khung giờ trống"/>}

        <Text style={s.label}>GHI CHÚ</Text>
        <Input value={note} onChangeText={setNote}
          placeholder="Nhập ghi chú..." multiline/>

        <View style={s.card}>
          <Text style={s.muted}>TỔNG THANH TOÁN</Text>
          <Text style={s.price}>
            {money(selected?.price ?? selected?.timeSlotId?.price)}
          </Text>
        </View>

        <Button
          title={saving ? 'ĐANG XỬ LÝ...' :
            existing ? 'LƯU THAY ĐỔI' : 'XÁC NHẬN ĐẶT SÂN'}
          onPress={saveBooking}
          disabled={saving || !selected}
        />
      </ScrollView>
    </Page>
  );
}

// DANH SÁCH LỊCH ĐẶT

export function BookingsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setItems(getList(await api.get('/bookings'), 'bookings'));
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    load();
  }, [load]));

  function action(item, type) {
    Alert.alert(
      'Xác nhận',
      type === 'cancel' ? 'Bạn muốn hủy lịch này?' :
        'Bạn xác nhận đã sử dụng sân?',
      [
        { text: 'Quay lại', style: 'cancel' },
        {
          text: 'Đồng ý',
          onPress: async () => {
            try {
              const response = await api.put(
                `/bookings/${item._id}/${type}`
              );
              if (response.data?.success === false) {
                throw new Error(response.data.message);
              }
              Alert.alert('Thành công', 'Đã cập nhật lịch đặt');
              load();
            } catch (err) {
              Alert.alert('Thao tác thất bại', getError(err));
            }
          }
        }
      ]
    );
  }

  return (
    <Page title="LỊCH ĐẶT CỦA TÔI"
      navigation={navigation}>
      {loading ? <Loading/> : error ?
        <Empty message={error} retry={load}/> :
        <ScrollView
          contentContainerStyle={s.content}
          refreshControl={
            <RefreshControl refreshing={loading}
              onRefresh={load} tintColor={C.primary}/>
          }
        >
          <View style={s.hero}>
            <Text style={s.muted}>TỔNG LỊCH ĐẶT</Text>
            <Text style={s.price}>{items.length}</Text>
          </View>

          {items.length === 0 &&
            <Empty message="Bạn chưa có lịch đặt sân"/>}

          {items.map(item => (
            <View style={s.card} key={item._id}>
              <Text style={s.green}>
                {statuses[item.status] || item.status}
              </Text>

              <Text style={s.big}>
                {item.courtId?.name ||
                 item.court?.name ||
                 item.courtName || 'Sân thể thao'}
              </Text>

              <Text style={s.muted}>
                Ngày: {String(item.bookingDate || '').slice(0,10)}
              </Text>

              <Text style={s.muted}>
                Giờ: {item.timeSlotId?.startTime || ''}
                {' - '}
                {item.timeSlotId?.endTime || ''}
              </Text>

              <Text style={s.price}>
                {money(item.totalPrice ?? item.total ?? item.price)}
              </Text>

              {item.status === 'pending' && <>
                <Button title="ĐỔI LỊCH" onPress={() =>
                  navigation.navigate('Booking', {
                    court: item.courtId,
                    booking: item
                  })
                }/>
                <Button title="HỦY LỊCH" danger
                  onPress={() => action(item, 'cancel')}/>
              </>}

              {['confirmed','approved'].includes(item.status) && <>
                <Button title="XÁC NHẬN SỬ DỤNG"
                  onPress={() => action(item, 'confirm-use')}/>
                <Button title="HỦY LỊCH" danger
                  onPress={() => action(item, 'cancel')}/>
              </>}

              {['completed','checked_in'].includes(item.status) &&
                <Button title="ĐÁNH GIÁ SÂN"
                  onPress={() =>
                    navigation.navigate('Review', { booking: item })
                  }/>}
            </View>
          ))}
        </ScrollView>
      }
    </Page>
  );
}

// ĐÁNH GIÁ SÂN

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

      const response = await api.post('/reviews', {
        bookingId: booking._id,
        courtId: booking.courtId?._id || booking.courtId,
        rating,
        comment: comment.trim()
      });

      if (response.data?.success === false) {
        throw new Error(response.data.message);
      }

      Alert.alert('Thành công', 'Cảm ơn bạn đã đánh giá');
      navigation.goBack();

    } catch (err) {
      Alert.alert('Lỗi', getError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page title="ĐÁNH GIÁ SÂN" navigation={navigation}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.hero}>
          <Ionicons name="star"
            size={60} color="#FBBF24"/>
          <Text style={s.big}>Trải nghiệm của bạn?</Text>

          <View style={s.stars}>
            {[1,2,3,4,5].map(n => (
              <TouchableOpacity key={n}
                onPress={() => setRating(n)}>
                <Ionicons
                  name={n <= rating ? 'star' : 'star-outline'}
                  color="#FBBF24" size={36}/>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.green}>{rating}/5 sao</Text>
        </View>

        <Text style={s.label}>NHẬN XÉT</Text>

        <Input multiline numberOfLines={5}
          placeholder="Chia sẻ trải nghiệm của bạn..."
          value={comment} onChangeText={setComment}/>

        <Button title={saving ? 'ĐANG GỬI...' : 'GỬI ĐÁNH GIÁ'}
          onPress={submit} disabled={saving}/>
      </ScrollView>
    </Page>
  );
}

// HỒ SƠ CÁ NHÂN

export function ProfileScreen({ navigation, onLogout }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try {
      setLoading(true);
      setError('');

      const data = getData(await api.get('/profile'));
      const user = data.user || data;

      setName(user.fullname || user.fullName || user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setRole(user.role || '');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(useCallback(() => {
    load();
  }, []));

  async function save() {
    if (!name.trim()) {
      Alert.alert('Thông báo', 'Không được bỏ trống họ tên');
      return;
    }

    try {
      setSaving(true);

      const response = await api.put('/profile', {
        fullname: name.trim(),
        phone: phone.trim()
      });

      if (response.data?.success === false) {
        throw new Error(response.data.message);
      }

      const old = JSON.parse(
        await SecureStore.getItemAsync('user') || '{}'
      );

      await SecureStore.setItemAsync('user', JSON.stringify({
        ...old,
        fullname: name.trim(),
        fullName: name.trim(),
        name: name.trim(),
        phone: phone.trim()
      }));

      Alert.alert('Thành công', 'Đã cập nhật hồ sơ');

    } catch (err) {
      Alert.alert('Lỗi', getError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page title="HỒ SƠ CÁ NHÂN" navigation={navigation}>
      {loading ? <Loading/> : error ?
        <Empty message={error} retry={load}/> :
        <ScrollView contentContainerStyle={s.content}>
          <View style={s.hero}>
            <Ionicons name="person-circle-outline"
              size={85} color={C.primary}/>
            <Text style={s.big}>{name}</Text>
            <Text style={s.green}>{role}</Text>
          </View>

          <Text style={s.label}>HỌ VÀ TÊN</Text>
          <Input value={name} onChangeText={setName}/>

          <Text style={s.label}>EMAIL</Text>
          <Input value={email} editable={false}/>

          <Text style={s.label}>SỐ ĐIỆN THOẠI</Text>
          <Input value={phone} onChangeText={setPhone}
            keyboardType="phone-pad"/>

          <Button title="LƯU THÔNG TIN"
            onPress={save} disabled={saving}/>

          <Button title="ĐĂNG XUẤT" danger
            onPress={() =>
              Alert.alert('Đăng xuất', 'Bạn muốn đăng xuất?', [
                { text: 'Hủy', style: 'cancel' },
                { text: 'Đồng ý', onPress: onLogout }
              ])
            }/>

          <Text style={s.footer}>SPORT ARENA © 2026</Text>
        </ScrollView>
      }
    </Page>
  );
}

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
