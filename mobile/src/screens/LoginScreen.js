import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import api from '../services/apiService';
import { COLORS } from '../config/theme';

export default function LoginScreen({ onLogin }) {
  const [registerMode, setRegisterMode] = useState(false);
  const [fullname, setFullname] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      Alert.alert('Thông báo', 'Vui lòng nhập email và mật khẩu');
      return;
    }

    if (registerMode && (!fullname.trim() || password.length < 8)) {
      Alert.alert('Thông báo', 'Nhập họ tên và mật khẩu tối thiểu 8 ký tự');
      return;
    }

    try {
      setLoading(true);

      const result = await api.post(
        registerMode ? '/auth/register' : '/auth/login',
        {
          email: email.trim(),
          password,
          ...(registerMode
            ? { fullname: fullname.trim(), phone: phone.trim() }
            : {})
        }
      );

      const data = result.data;

      if (!data.token || !data.user) {
        throw new Error('Không nhận được thông tin đăng nhập');
      }

      await SecureStore.setItemAsync('token', data.token);
      await SecureStore.setItemAsync('user', JSON.stringify(data.user));

      Alert.alert(
        'Thành công',
        registerMode ? 'Đăng ký thành công!' : 'Đăng nhập thành công!'
      );

      onLogin?.();
    } catch (error) {
      Alert.alert(
        registerMode ? 'Đăng ký thất bại' : 'Đăng nhập thất bại',
        error.response?.data?.message ||
        error.message ||
        'Không thể kết nối máy chủ'
      );
    } finally {
      setLoading(false);
    }
  }

  function field(label, icon, value, setter, placeholder, options = {}) {
    return (
      <>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.inputBox}>
          <Ionicons name={icon} size={22} color={COLORS.muted} />
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setter}
            placeholder={placeholder}
            placeholderTextColor={COLORS.muted}
            editable={!loading}
            {...options}
          />
        </View>
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoBox}>
          <Ionicons name="trophy" size={46} color={COLORS.primary} />
        </View>

        <Text style={styles.brand}>SPORT ARENA</Text>
        <Text style={styles.slogan}>PLAY HARD • BOOK SMART</Text>

        <Text style={styles.heading}>
          {registerMode ? 'Tạo tài khoản' : 'Chào mừng trở lại!'}
        </Text>

        <Text style={styles.subtitle}>
          {registerMode
            ? 'Đăng ký để bắt đầu đặt sân thể thao.'
            : 'Đăng nhập để bắt đầu hành trình thể thao.'}
        </Text>

        {registerMode && (
          <>
            {field('HỌ TÊN', 'person-outline', fullname, setFullname, 'Nhập họ tên')}
            {field('SỐ ĐIỆN THOẠI', 'call-outline', phone, setPhone, 'Nhập số điện thoại', {
              keyboardType: 'phone-pad'
            })}
          </>
        )}

        {field('ĐỊA CHỈ EMAIL', 'mail-outline', email, setEmail, 'Nhập email', {
          keyboardType: 'email-address',
          autoCapitalize: 'none'
        })}

        <Text style={styles.label}>MẬT KHẨU</Text>

        <View style={styles.inputBox}>
          <Ionicons name="lock-closed-outline" size={22} color={COLORS.muted} />

          <TextInput
            style={styles.input}
            placeholder="Nhập mật khẩu"
            placeholderTextColor={COLORS.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            editable={!loading}
          />

          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={23}
              color={COLORS.muted}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={submit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.background} />
          ) : (
            <Text style={styles.buttonText}>
              {registerMode ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchButton}
          disabled={loading}
          onPress={() => setRegisterMode(!registerMode)}
        >
          <Text style={styles.switchText}>
            {registerMode
              ? 'Đã có tài khoản? Đăng nhập'
              : 'Chưa có tài khoản? Đăng ký'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          SPORT ARENA © 2026
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 26,
    paddingTop: 60
  },
  logoBox: {
    width: 86,
    height: 86,
    borderRadius: 25,
    backgroundColor: COLORS.card,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary
  },
  brand: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 18,
    letterSpacing: 2
  },
  slogan: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 8,
    marginBottom: 35
  },
  heading: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 30
  },
  label: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 60,
    marginBottom: 20,
    gap: 12
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: 15
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 19,
    borderRadius: 14,
    alignItems: 'center'
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.background
  },
  switchButton: {
    padding: 20,
    alignItems: 'center'
  },
  switchText: {
    color: COLORS.primary,
    fontWeight: '700'
  },
  footer: {
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 25
  }
});
