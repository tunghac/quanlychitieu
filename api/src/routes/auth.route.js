const router = require('express').Router();
const { dangNhap, dangKy } = require('../controllers/auth.controller');

router.post('/auth/dang-nhap', dangNhap);
router.post('/auth/dang-ky', dangKy);

module.exports = router;
