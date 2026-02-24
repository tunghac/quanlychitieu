import { deleteJson, getJson, postJson, putJson } from './api';
import type { ThuChiItem } from '../types/app.types';

export function layDanhSachThuChi(): Promise<ThuChiItem[]> {
  return getJson<ThuChiItem[]>('/quanly-thuchi');
}

type SaveThuChiBody = {
  uid: number;
  loai: 'THU' | 'CHI';
  gia_tri: number;
  noi_dung: string;
  ngay: string;
  nhom_id: number;
};

export function themThuChi(body: SaveThuChiBody): Promise<ThuChiItem[]> {
  return postJson<ThuChiItem[]>('/quanly-thuchi', body);
}

export function suaThuChi(id: number, body: SaveThuChiBody): Promise<ThuChiItem[]> {
  return putJson<ThuChiItem[]>(`/quanly-thuchi/${id}`, body);
}

export function xoaThuChi(id: number): Promise<ThuChiItem[]> {
  return deleteJson<ThuChiItem[]>(`/quanly-thuchi/${id}`);
}
