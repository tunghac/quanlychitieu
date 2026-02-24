import { postJson } from './api';
import type { UserInfo } from '../types/app.types';

type DangNhapBody = {
  username: string;
  matkhau: string;
};

type DangKyBody = {
  username: string;
  matkhau: string;
  ten: string;
  email?: string;
};

export function dangNhap(body: DangNhapBody): Promise<UserInfo> {
  return postJson<UserInfo>('/auth/dang-nhap', body);
}

export function dangKy(body: DangKyBody): Promise<UserInfo> {
  return postJson<UserInfo>('/auth/dang-ky', body);
}
