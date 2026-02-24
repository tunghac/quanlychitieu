import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { layDanhSachThuChi } from '../services/thuchi.service';
import AuthScreen from '../screens/auth.screen';
import HomeScreen from '../screens/home.screen';
import TaiKhoanScreen from '../screens/taikhoan.screen';
import ThongKeScreen from '../screens/thongke.screen';
import ThuChiScreen from '../screens/thuchi.screen';
import type { ThuChiItem, UserInfo } from '../types/app.types';

type TabKey = 'home' | 'thuchi' | 'thongke' | 'taikhoan';

const tabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: 'home', label: 'Trang chủ', icon: '🏠' },
  { key: 'taikhoan', label: 'Tài khoản', icon: '👤' },
  { key: 'thuchi', label: 'Quản lý', icon: '📒' },
  { key: 'thongke', label: 'Thống kê', icon: '📊' },
];

export default function AppNavigator() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [currentTab, setCurrentTab] = useState<TabKey>('home');
  const [cachedThuChi, setCachedThuChi] = useState<ThuChiItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const loadThuChi = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const rows = await layDanhSachThuChi();
      setCachedThuChi(rows);
    } catch (e) {
      setDataError(e instanceof Error ? e.message : 'Không tải được dữ liệu');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadThuChi();
    }
  }, [loadThuChi, user]);

  if (!user) {
    return <AuthScreen onAuthenticated={setUser} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        {currentTab === 'home' ? (
          <HomeScreen user={user} data={cachedThuChi} loading={loadingData} error={dataError} />
        ) : null}
        {currentTab === 'thuchi' ? (
          <ThuChiScreen
            user={user}
            data={cachedThuChi}
            loading={loadingData}
            error={dataError}
            onReload={loadThuChi}
          />
        ) : null}
        {currentTab === 'thongke' ? (
          <ThongKeScreen data={cachedThuChi} loading={loadingData} error={dataError} />
        ) : null}
        {currentTab === 'taikhoan' ? (
          <TaiKhoanScreen user={user} data={cachedThuChi} loading={loadingData} error={dataError} />
        ) : null}
      </View>

      <View style={styles.tabbar}>
        {tabs.map(tab => (
          <Pressable
            key={tab.key}
            style={[styles.tabButton, currentTab === tab.key ? styles.tabButtonActive : null]}
            onPress={() => setCurrentTab(tab.key)}
          >
            <Text style={styles.icon}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, currentTab === tab.key ? styles.tabLabelActive : null]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
        <Pressable
          style={styles.tabButton}
          onPress={() => {
            setUser(null);
            setCurrentTab('home');
            setCachedThuChi([]);
          }}
        >
          <Text style={styles.icon}>🚪</Text>
          <Text style={styles.tabLabel}>Đăng xuất</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  body: {
    flex: 1,
  },
  tabbar: {
    flexDirection: 'row',
    borderTopWidth: 1.2,
    borderColor: '#cbd5e1',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#ffffff',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: '#e0f2fe',
  },
  icon: {
    fontSize: 19,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#0369a1',
    fontWeight: '700',
  },
});
