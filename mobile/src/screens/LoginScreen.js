
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import api from '../services/apiService';
import { COLORS } from '../config/theme';

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Thông báo',
        'Vui lòng nhập email và mật khẩu'
      );
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/auth/login', {
        email: email.trim(),
        password,
      });

      const result = response.data;

      const token = result.token || result.data?.token;
      const user = result.user || result.data?.user;

      if (!token) {
        throw new Error('Không nhận được token');
      }

      await SecureStore.setItemAsync('token', token);

      if (user) {
        await SecureStore.setItemAsync(
          'user',
          JSON.stringify(user)
        );
      }

      Alert.alert('Thành công', 'Đăng nhập thành công!');
      onLogin?.();

    } catch (error) {
      Alert.alert(
        'Đăng nhập thất bại',
        error.response?.data?.message ||
        error.message ||
        'Không thể kết nối máy chủ'
      );
    } finally {
      setLoading(false);
    }
  };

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
          <Ionicons
            name="trophy"
            size={46}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.brand}>SPORT ARENA</Text>
        <Text style={styles.slogan}>
          PLAY HARD • BOOK SMART
        </Text>

        <Text style={styles.heading}>
          Chào mừng trở lại!
        </Text>

        <Text style={styles.subtitle}>
          Đăng nhập để bắt đầu hành trình thể thao.
        </Text>

        <Text style={styles.label}>ĐỊA CHỈ EMAIL</Text>

        <View style={styles.inputBox}>
          <Ionicons
            name="mail-outline"
            size={22}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.input}
            placeholder="Nhập email của bạn"
            placeholderTextColor={COLORS.muted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <Text style={styles.label}>MẬT KHẨU</Text>

        <View style={styles.inputBox}>
          <Ionicons
            name="lock-closed-outline"
            size={22}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.input}
            placeholder="Nhập mật khẩu"
            placeholderTextColor={COLORS.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={23}
              color={COLORS.muted}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.background} />
          ) : (
            <Text style={styles.buttonText}>
              ĐĂNG NHẬP
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            SPORT ARENA © 2026
          </Text>
          <Text style={styles.footerBrand}>
            SMART SPORT BOOKING SYSTEM
          </Text>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 26,
    paddingTop: 60,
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
    borderColor: COLORS.primary,
  },
  brand: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 18,
    letterSpacing: 2,
  },
  slogan: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 8,
    marginBottom: 45,
  },
  heading: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 30,
  },
  label: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 10,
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
    marginBottom: 23,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.white,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 19,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.background,
    letterSpacing: 1,
  },
  footer: {
    alignItems: 'center',
    marginTop: 50,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  footerBrand: {
    color: COLORS.primary,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 6,
  },
});
