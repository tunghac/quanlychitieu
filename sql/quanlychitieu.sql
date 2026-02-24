
CREATE DATABASE QL_ChiTieu;
GO

USE QL_ChiTieu;
GO

CREATE TABLE NguoiDung (
    uid INT IDENTITY(1,1) PRIMARY KEY,
    username NVARCHAR(50) NOT NULL UNIQUE,
    matkhau NVARCHAR(255) NOT NULL,
    ten NVARCHAR(100) NOT NULL,
    email NVARCHAR(100),
    role NVARCHAR(10) NOT NULL
        CHECK (role IN (N'ADMIN', N'USER'))
);

INSERT INTO NguoiDung (username, matkhau, ten, email, role) VALUES
(N'admin', N'123456', N'Quản trị viên', N'admin@gmail.com', N'ADMIN'),
(N'user1', N'123456', N'Nguyễn Văn A',  N'a@gmail.com',     N'USER'),
(N'user2', N'123456', N'Trần Thị B',    N'b@gmail.com',     N'USER');

CREATE TABLE ThuNhap (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ten_thunhap NVARCHAR(100) NOT NULL
);

INSERT INTO ThuNhap (ten_thunhap) VALUES
(N'Lương'),
(N'Thưởng'),
(N'Bán hàng'),
(N'Lãi tiết kiệm'),
(N'Thu nhập khác');

CREATE TABLE ChiTieu (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ten_chitieu NVARCHAR(100) NOT NULL
);

INSERT INTO ChiTieu (ten_chitieu) VALUES
(N'Ăn uống'),
(N'Đi lại'),
(N'Mua sắm'),
(N'Giải trí'),
(N'Tiền nhà'),
(N'Học tập'),
(N'Khác');

CREATE TABLE ThuChi (
    id INT IDENTITY(1,1) PRIMARY KEY,
    uid INT NOT NULL,
    thunhap_id INT NULL,
    chitieu_id INT NULL,
    gia_tri DECIMAL(15,2) NOT NULL,
    noi_dung NVARCHAR(255),
    ngay DATE NOT NULL,
    loai NVARCHAR(3) NOT NULL
        CHECK (loai IN (N'THU', N'CHI')),

    CONSTRAINT FK_ThuChi_NguoiDung
        FOREIGN KEY (uid) REFERENCES NguoiDung(uid)
        ON DELETE CASCADE,

    CONSTRAINT FK_ThuChi_ThuNhap
        FOREIGN KEY (thunhap_id) REFERENCES ThuNhap(id),

    CONSTRAINT FK_ThuChi_ChiTieu
        FOREIGN KEY (chitieu_id) REFERENCES ChiTieu(id),

    CONSTRAINT CK_ThuChi_Loai
        CHECK (
            (loai = N'THU' AND thunhap_id IS NOT NULL AND chitieu_id IS NULL)
            OR
            (loai = N'CHI' AND chitieu_id IS NOT NULL AND thunhap_id IS NULL)
        )
);


-- THU
INSERT INTO ThuChi (uid, thunhap_id, gia_tri, noi_dung, ngay, loai) VALUES
(2, 1, 10000000, N'Lương tháng 1',        '2026-01-01', N'THU'),
(2, 2, 2000000,  N'Thưởng cuối năm',      '2026-01-05', N'THU'),
(2, 3, 1500000,  N'Bán laptop cũ',        '2026-01-07', N'THU'),
(2, 4, 500000,   N'Lãi tiết kiệm',        '2026-01-10', N'THU'),
(2, 5, 800000,   N'Freelance',            '2026-01-15', N'THU');

-- CHI
INSERT INTO ThuChi (uid, chitieu_id, gia_tri, noi_dung, ngay, loai) VALUES
(2, 1, 70000,    N'Ăn sáng',              '2026-01-02', N'CHI'),
(2, 2, 50000,    N'Đổ xăng',               '2026-01-03', N'CHI'),
(2, 3, 1200000,  N'Mua quần áo',           '2026-01-08', N'CHI'),
(2, 5, 3500000,  N'Tiền nhà tháng 1',      '2026-01-01', N'CHI'),
(2, 6, 900000,   N'Đóng học phí',          '2026-01-12', N'CHI');


-- THU
INSERT INTO ThuChi (uid, thunhap_id, gia_tri, noi_dung, ngay, loai) VALUES
(3, 1, 12000000, N'Lương công ty X',       '2026-01-01', N'THU'),
(3, 2, 1000000,  N'Thưởng KPI',            '2026-01-04', N'THU'),
(3, 3, 2000000,  N'Bán hàng online',       '2026-01-09', N'THU'),
(3, 4, 600000,   N'Lãi gửi ngân hàng',     '2026-01-11', N'THU'),
(3, 5, 400000,   N'Việc làm thêm',         '2026-01-18', N'THU');

-- CHI
INSERT INTO ThuChi (uid, chitieu_id, gia_tri, noi_dung, ngay, loai) VALUES
(3, 1, 90000,    N'Ăn trưa',               '2026-01-02', N'CHI'),
(3, 2, 70000,    N'Gửi xe + xăng',         '2026-01-03', N'CHI'),
(3, 3, 2000000,  N'Mua điện thoại',        '2026-01-10', N'CHI'),
(3, 4, 500000,   N'Du lịch ngắn ngày',     '2026-01-14', N'CHI'),
(3, 7, 300000,   N'Chi phí phát sinh',     '2026-01-20', N'CHI');
