const { sql, config } = require('../config/db');

async function dangNhap(req, res) {
  const { username, matkhau } = req.body || {};
  if (!username || !matkhau) {
    return res.status(400).json({ error: 'Thieu username hoac matkhau' });
  }

  try {
    await sql.connect(config);
    const request = new sql.Request();
    request.input('username', sql.NVarChar(50), username);
    request.input('matkhau', sql.NVarChar(255), matkhau);

    const result = await request.query(`
      SELECT TOP 1 uid, username, ten, email, role
      FROM NguoiDung
      WHERE username = @username AND matkhau = @matkhau
    `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Sai tai khoan hoac mat khau' });
    }

    return res.json(result.recordset[0]);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

async function dangKy(req, res) {
  const { username, matkhau, ten, email } = req.body || {};
  if (!username || !matkhau || !ten) {
    return res.status(400).json({ error: 'Thieu thong tin bat buoc' });
  }

  try {
    await sql.connect(config);
    const check = new sql.Request();
    check.input('username', sql.NVarChar(50), username);
    const existed = await check.query(`
      SELECT TOP 1 uid FROM NguoiDung WHERE username = @username
    `);

    if (existed.recordset.length > 0) {
      return res.status(409).json({ error: 'Username da ton tai' });
    }

    const insert = new sql.Request();
    insert.input('username', sql.NVarChar(50), username);
    insert.input('matkhau', sql.NVarChar(255), matkhau);
    insert.input('ten', sql.NVarChar(100), ten);
    insert.input('email', sql.NVarChar(100), email || null);
    insert.input('role', sql.NVarChar(10), 'USER');

    const created = await insert.query(`
      INSERT INTO NguoiDung (username, matkhau, ten, email, role)
      OUTPUT INSERTED.uid, INSERTED.username, INSERTED.ten, INSERTED.email, INSERTED.role
      VALUES (@username, @matkhau, @ten, @email, @role)
    `);

    return res.status(201).json(created.recordset[0]);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

module.exports = { dangNhap, dangKy };
