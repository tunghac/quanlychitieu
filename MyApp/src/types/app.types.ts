export type UserInfo = {
  uid: number;
  username: string;
  ten: string;
  email: string | null;
  role: 'ADMIN' | 'USER';
};

export type ThuChiItem = {
  id: number;
  uid: number;
  thunhap_id: number | null;
  chitieu_id: number | null;
  nguoi_dung: string;
  loai: 'THU' | 'CHI';
  gia_tri: number;
  noi_dung: string | null;
  ngay: string;
  ten_thunhap: string | null;
  ten_chitieu: string | null;
};
