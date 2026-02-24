const router = require('express').Router();
const {
  layDanhSachThuChi,
  themThuChi,
  suaThuChi,
  xoaThuChi,
} = require('../controllers/quanly_thuchi.controller');

router.get('/quanly-thuchi', layDanhSachThuChi);
router.post('/quanly-thuchi', themThuChi);
router.put('/quanly-thuchi/:id', suaThuChi);
router.delete('/quanly-thuchi/:id', xoaThuChi);

module.exports = router;
