import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { suaThuChi, themThuChi, xoaThuChi } from '../services/thuchi.service';
import type { ThuChiItem, UserInfo } from '../types/app.types';

type SideKey = 'thu' | 'chi';
type PeriodKey = 'ngay' | 'thang' | 'nam';
type FormMode = 'add' | 'edit';

type Props = {
  user: UserInfo;
  data: ThuChiItem[];
  loading: boolean;
  error: string;
  onReload: () => void;
};

type FormState = {
  loai: 'THU' | 'CHI';
  gia_tri: string;
  noi_dung: string;
  ngay: string;
  nhom_id: string;
};

const periodLabels: Record<PeriodKey, string> = {
  ngay: 'Ngày',
  thang: 'Tháng',
  nam: 'Năm',
};

function localTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, '0');
  const d = `${now.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function filterByPeriod(data: ThuChiItem[], period: PeriodKey): ThuChiItem[] {
  const today = localTodayIso();
  const month = today.slice(0, 7);
  const year = today.slice(0, 4);
  if (period === 'ngay') return data.filter(item => item.ngay.slice(0, 10) === today);
  if (period === 'thang') return data.filter(item => item.ngay.slice(0, 7) === month);
  return data.filter(item => item.ngay.slice(0, 4) === year);
}

function buildDefaultForm(side: SideKey): FormState {
  return {
    loai: side === 'thu' ? 'THU' : 'CHI',
    gia_tri: '',
    noi_dung: '',
    ngay: localTodayIso(),
    nhom_id: '',
  };
}

export default function ThuChiScreen({ user, data, loading, error, onReload }: Props) {
  const [side, setSide] = useState<SideKey>('thu');
  const [period, setPeriod] = useState<PeriodKey>('ngay');
  const [selected, setSelected] = useState<ThuChiItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('add');
  const [form, setForm] = useState<FormState>(buildDefaultForm('thu'));
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const byPeriod = filterByPeriod(data, period);
    return byPeriod.filter(item => (side === 'thu' ? item.loai === 'THU' : item.loai === 'CHI'));
  }, [data, period, side]);

  const isValidForm =
    Number(form.gia_tri) > 0 &&
    Number(form.nhom_id) > 0 &&
    Boolean(form.ngay.trim()) &&
    Boolean(form.loai);

  const openAddForm = () => {
    setFormMode('add');
    setForm(buildDefaultForm(side));
    setShowForm(true);
  };

  const openEditForm = () => {
    if (!selected) {
      Alert.alert('Thông báo', 'Vui lòng chọn một dòng dữ liệu để sửa.');
      return;
    }
    const nhomId = selected.loai === 'THU' ? selected.thunhap_id : selected.chitieu_id;
    setFormMode('edit');
    setForm({
      loai: selected.loai,
      gia_tri: String(selected.gia_tri),
      noi_dung: selected.noi_dung || '',
      ngay: selected.ngay.slice(0, 10),
      nhom_id: String(nhomId || ''),
    });
    setShowForm(true);
  };

  const handleDelete = () => {
    if (!selected) {
      Alert.alert('Thông báo', 'Vui lòng chọn một dòng dữ liệu để xóa.');
      return;
    }
    Alert.alert('Xác nhận', `Xóa giao dịch #${selected.id}?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            setSaving(true);
            await xoaThuChi(selected.id);
            setSelected(null);
            await onReload();
            Alert.alert('Thành công', 'Đã xóa dữ liệu.');
          } catch (e) {
            Alert.alert('Lỗi', e instanceof Error ? e.message : 'Xóa thất bại');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  const handleSave = async () => {
    if (!isValidForm) {
      Alert.alert('Thiếu dữ liệu', 'Vui lòng nhập đầy đủ thông tin bắt buộc.');
      return;
    }
    try {
      setSaving(true);
      const payload = {
        uid: user.uid,
        loai: form.loai,
        gia_tri: Number(form.gia_tri),
        noi_dung: form.noi_dung.trim(),
        ngay: form.ngay,
        nhom_id: Number(form.nhom_id),
      };

      if (formMode === 'add') {
        await themThuChi(payload);
      } else if (selected) {
        await suaThuChi(selected.id, payload);
      }

      setShowForm(false);
      setSelected(null);
      await onReload();
      Alert.alert('Thành công', 'Dữ liệu đã được lưu và cập nhật toàn bộ giao diện.');
    } catch (e) {
      Alert.alert('Lỗi', e instanceof Error ? e.message : 'Không thể lưu dữ liệu');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topHalf}>
        <View style={styles.sideCard}>
          <Text style={styles.sideTitle}>Quản lý thu nhập</Text>
          <View style={styles.periodRow}>
            {(['ngay', 'thang', 'nam'] as PeriodKey[]).map(key => (
              <Pressable
                key={`thu-${key}`}
                style={[
                  styles.periodBtn,
                  side === 'thu' && period === key ? styles.periodBtnActive : null,
                ]}
                onPress={() => {
                  setSide('thu');
                  setPeriod(key);
                }}
              >
                <Text style={styles.periodText}>{periodLabels[key]}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.sideCard}>
          <Text style={styles.sideTitle}>Quản lý chi tiêu</Text>
          <View style={styles.periodRow}>
            {(['ngay', 'thang', 'nam'] as PeriodKey[]).map(key => (
              <Pressable
                key={`chi-${key}`}
                style={[
                  styles.periodBtn,
                  side === 'chi' && period === key ? styles.periodBtnActive : null,
                ]}
                onPress={() => {
                  setSide('chi');
                  setPeriod(key);
                }}
              >
                <Text style={styles.periodText}>{periodLabels[key]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.midSection}>
        <View style={styles.midHeader}>
          <Text style={styles.midTitle}>Dữ liệu SQL: {side.toUpperCase()} theo {periodLabels[period]}</Text>
          <Pressable style={styles.reloadBtn} onPress={onReload}>
            <Text style={styles.reloadText}>Tải lại</Text>
          </Pressable>
        </View>

        {loading ? <Text style={styles.infoText}>Đang tải dữ liệu...</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.row, selected?.id === item.id ? styles.rowActive : null]}
              onPress={() => setSelected(item)}
            >
              <Text style={styles.rowMain}>#{item.id} - {Number(item.gia_tri).toLocaleString('vi-VN')} đ</Text>
              <Text style={styles.rowSub}>{item.noi_dung || '(không có nội dung)'}</Text>
              <Text style={styles.rowMeta}>Ngày: {item.ngay.slice(0, 10)}</Text>
            </Pressable>
          )}
        />
      </View>

      <View style={styles.actionRow}>
        <Pressable style={styles.actionBtn} onPress={openAddForm}>
          <Text style={styles.actionText}>Thêm</Text>
        </Pressable>
        <Pressable style={styles.actionBtn} onPress={openEditForm}>
          <Text style={styles.actionText}>Sửa</Text>
        </Pressable>
        <Pressable style={styles.actionBtnDelete} onPress={handleDelete} disabled={saving}>
          <Text style={styles.actionText}>Xóa</Text>
        </Pressable>
        <Pressable style={styles.actionBtnSave} onPress={handleSave} disabled={!showForm || saving}>
          <Text style={styles.actionText}>Lưu</Text>
        </Pressable>
      </View>

      <Modal visible={showForm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {formMode === 'add' ? 'Thêm giao dịch mới' : 'Sửa giao dịch'}
            </Text>

            <View style={styles.toggleRow}>
              <Pressable
                style={[styles.toggleBtn, form.loai === 'THU' ? styles.toggleBtnActive : null]}
                onPress={() => setForm(prev => ({ ...prev, loai: 'THU' }))}
              >
                <Text style={styles.toggleText}>THU</Text>
              </Pressable>
              <Pressable
                style={[styles.toggleBtn, form.loai === 'CHI' ? styles.toggleBtnActive : null]}
                onPress={() => setForm(prev => ({ ...prev, loai: 'CHI' }))}
              >
                <Text style={styles.toggleText}>CHI</Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Giá trị"
              keyboardType="numeric"
              value={form.gia_tri}
              onChangeText={v => setForm(prev => ({ ...prev, gia_tri: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder={form.loai === 'THU' ? 'ID nhóm ThuNhap' : 'ID nhóm ChiTieu'}
              keyboardType="numeric"
              value={form.nhom_id}
              onChangeText={v => setForm(prev => ({ ...prev, nhom_id: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Ngày (YYYY-MM-DD)"
              value={form.ngay}
              onChangeText={v => setForm(prev => ({ ...prev, ngay: v }))}
            />
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="Nội dung"
              value={form.noi_dung}
              onChangeText={v => setForm(prev => ({ ...prev, noi_dung: v }))}
              multiline
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.modalBtnCancel} onPress={() => setShowForm(false)}>
                <Text style={styles.modalBtnText}>Đóng</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtnSave, !isValidForm ? styles.modalBtnDisabled : null]}
                onPress={handleSave}
                disabled={!isValidForm || saving}
              >
                <Text style={styles.modalBtnText}>{saving ? 'Đang lưu...' : 'Lưu'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    padding: 12,
    gap: 10,
  },
  topHalf: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  sideCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    padding: 10,
  },
  sideTitle: {
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  periodRow: {
    gap: 6,
  },
  periodBtn: {
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  periodBtnActive: {
    backgroundColor: '#e0f2fe',
    borderColor: '#7dd3fc',
  },
  periodText: {
    color: '#334155',
    fontWeight: '700',
  },
  midSection: {
    flex: 1.3,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    padding: 10,
  },
  midHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  midTitle: {
    fontWeight: '800',
    color: '#0f172a',
  },
  reloadBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#f8fafc',
  },
  reloadText: {
    color: '#334155',
    fontWeight: '700',
  },
  infoText: {
    color: '#334155',
    marginBottom: 6,
  },
  error: {
    color: '#b91c1c',
    marginBottom: 6,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  rowActive: {
    backgroundColor: '#e0f2fe',
  },
  rowMain: {
    fontWeight: '700',
    color: '#0f172a',
  },
  rowSub: {
    color: '#475569',
    marginTop: 2,
  },
  rowMeta: {
    color: '#64748b',
    marginTop: 2,
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#0284c7',
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 10,
  },
  actionBtnDelete: {
    flex: 1,
    backgroundColor: '#dc2626',
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 10,
  },
  actionBtnSave: {
    flex: 1,
    backgroundColor: '#059669',
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 10,
  },
  actionText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.45)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: '#e0f2fe',
    borderColor: '#7dd3fc',
  },
  toggleText: {
    fontWeight: '700',
    color: '#0f172a',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 9,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  inputMulti: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  modalBtnCancel: {
    flex: 1,
    backgroundColor: '#64748b',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  modalBtnSave: {
    flex: 1,
    backgroundColor: '#0284c7',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  modalBtnDisabled: {
    opacity: 0.6,
  },
  modalBtnText: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
