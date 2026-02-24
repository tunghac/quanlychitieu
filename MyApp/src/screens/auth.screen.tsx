import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { dangKy, dangNhap } from '../services/auth.service';
import type { UserInfo } from '../types/app.types';

type Props = {
  onAuthenticated: (user: UserInfo) => void;
};

export default function AuthScreen({ onAuthenticated }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [matkhau, setMatkhau] = useState('');
  const [ten, setTen] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canSubmit = useMemo(() => {
    if (!username.trim() || !matkhau.trim()) return false;
    if (isRegister && !ten.trim()) return false;
    return true;
  }, [isRegister, matkhau, ten, username]);

  async function handleSubmit() {
    if (!canSubmit || loading) return;
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await dangKy({
          username: username.trim(),
          matkhau: matkhau.trim(),
          ten: ten.trim(),
          email: email.trim() || undefined,
        });
      }
      const user = await dangNhap({
        username: username.trim(),
        matkhau: matkhau.trim(),
      });
      onAuthenticated(user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Đã có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>Quản Lý Chi Tiêu</Text>
        <Text style={styles.caption}>Đăng nhập để tiếp tục quản lý thu chi</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>{isRegister ? 'Đăng ký' : 'Đăng nhập'}</Text>

        <TextInput
          style={styles.input}
          placeholder="Tên đăng nhập"
          placeholderTextColor="#94a3b8"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />

        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          value={matkhau}
          onChangeText={setMatkhau}
        />

        {isRegister ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Họ và tên"
              placeholderTextColor="#94a3b8"
              value={ten}
              onChangeText={setTen}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.button, !canSubmit || loading ? styles.buttonDisabled : null]}
          onPress={handleSubmit}
          disabled={!canSubmit || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isRegister ? 'Tạo tài khoản' : 'Vào ứng dụng'}</Text>
          )}
        </Pressable>

        <Pressable onPress={() => setIsRegister(prev => !prev)}>
          <Text style={styles.switchText}>
            {isRegister
              ? 'Đã có tài khoản? Chuyển sang đăng nhập'
              : 'Chưa có tài khoản? Chuyển sang đăng ký'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#eaf2ff',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 16,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
  },
  caption: {
    marginTop: 4,
    color: '#334155',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 14,
    color: '#1e293b',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
    color: '#0f172a',
  },
  error: {
    color: '#b91c1c',
    marginBottom: 10,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#0284c7',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  switchText: {
    color: '#0369a1',
    fontWeight: '600',
    textAlign: 'center',
  },
});
