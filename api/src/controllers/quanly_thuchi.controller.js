const { sql, config } = require('../config/db');

async function layDanhSachThuChi(req, res) {
  try {
    await sql.connect(config);
    const result = await sql.query(`
      SELECT TOP 200
        tc.id,
        tc.uid,
        tc.thunhap_id,
        tc.chitieu_id,
        nd.ten AS nguoi_dung,
        tc.loai,
        tc.gia_tri,
        tc.noi_dung,
        tc.ngay,
        tn.ten_thunhap,
        ct.ten_chitieu
      FROM ThuChi tc
      JOIN NguoiDung nd ON nd.uid = tc.uid
      LEFT JOIN ThuNhap tn ON tn.id = tc.thunhap_id
      LEFT JOIN ChiTieu ct ON ct.id = tc.chitieu_id
      ORDER BY tc.ngay DESC, tc.id DESC
    `);
    res.json(result.recordset);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function validateBody(body) {
  const uid = Number(body.uid);
  const giaTri = Number(body.gia_tri);
  const loai = body.loai;
  const ngay = String(body.ngay || '').slice(0, 10);
  const noiDung = body.noi_dung ? String(body.noi_dung) : null;
  const nhomId = Number(body.nhom_id);

  if (!uid || !giaTri || !loai || !ngay || !nhomId) {
    return { error: 'Thiếu thông tin bắt buộc' };
  }
  if (loai !== 'THU' && loai !== 'CHI') {
    return { error: 'Loại phải là THU hoặc CHI' };
  }

  return {
    uid,
    giaTri,
    loai,
    ngay,
    noiDung,
    thunhapId: loai === 'THU' ? nhomId : null,
    chitieuId: loai === 'CHI' ? nhomId : null,
  };
}

async function themThuChi(req, res) {
  const parsed = validateBody(req.body || {});
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  try {
    await sql.connect(config);
    const request = new sql.Request();
    request.input('uid', sql.Int, parsed.uid);
    request.input('thunhap_id', sql.Int, parsed.thunhapId);
    request.input('chitieu_id', sql.Int, parsed.chitieuId);
    request.input('gia_tri', sql.Decimal(15, 2), parsed.giaTri);
    request.input('noi_dung', sql.NVarChar(255), parsed.noiDung);
    request.input('ngay', sql.Date, parsed.ngay);
    request.input('loai', sql.NVarChar(3), parsed.loai);

    await request.query(`
      INSERT INTO ThuChi (uid, thunhap_id, chitieu_id, gia_tri, noi_dung, ngay, loai)
      VALUES (@uid, @thunhap_id, @chitieu_id, @gia_tri, @noi_dung, @ngay, @loai)
    `);

    return layDanhSachThuChi(req, res);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

async function suaThuChi(req, res) {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID không hợp lệ' });

  const parsed = validateBody(req.body || {});
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  try {
    await sql.connect(config);
    const request = new sql.Request();
    request.input('id', sql.Int, id);
    request.input('uid', sql.Int, parsed.uid);
    request.input('thunhap_id', sql.Int, parsed.thunhapId);
    request.input('chitieu_id', sql.Int, parsed.chitieuId);
    request.input('gia_tri', sql.Decimal(15, 2), parsed.giaTri);
    request.input('noi_dung', sql.NVarChar(255), parsed.noiDung);
    request.input('ngay', sql.Date, parsed.ngay);
    request.input('loai', sql.NVarChar(3), parsed.loai);

    await request.query(`
      UPDATE ThuChi
      SET uid = @uid,
          thunhap_id = @thunhap_id,
          chitieu_id = @chitieu_id,
          gia_tri = @gia_tri,
          noi_dung = @noi_dung,
          ngay = @ngay,
          loai = @loai
      WHERE id = @id
    `);

    return layDanhSachThuChi(req, res);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

async function xoaThuChi(req, res) {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID không hợp lệ' });

  try {
    await sql.connect(config);
    const request = new sql.Request();
    request.input('id', sql.Int, id);
    await request.query(`DELETE FROM ThuChi WHERE id = @id`);
    return layDanhSachThuChi(req, res);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

module.exports = { layDanhSachThuChi, themThuChi, suaThuChi, xoaThuChi };
