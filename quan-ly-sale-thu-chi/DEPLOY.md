# THÔNG TIN TRIỂN KHAI WEBAPP — VINHFLOW LEDGER (QUẢN LÝ SALE & THU CHI)

- **Script ID**: `1qdZWWrQ_1d3peMkSo8vrddhn4a6FGLaAeqPA7CS22ckWQPPWIycR1n70`
- **Apps Script Editor**: https://script.google.com/d/1qdZWWrQ_1d3peMkSo8vrddhn4a6FGLaAeqPA7CS22ckWQPPWIycR1n70/edit
- **Deployment ID**: `AKfycbwwx5ndhpUqDjDrBzAXXU2IrxBAWj8X2ob9b9uuXrwV-lRb1733LJD9ciEYkhR8t0we`
- **Production WebApp URL**: https://script.google.com/macros/s/AKfycbwwx5ndhpUqDjDrBzAXXU2IrxBAWj8X2ob9b9uuXrwV-lRb1733LJD9ciEYkhR8t0we/exec
- **Google Sheet Database ID**: `1lWdVtSQE9UC0DplXszA4fWp6WgNHS0c-kF1NThAMEcI`
- **Google Sheet URL**: https://docs.google.com/spreadsheets/d/1lWdVtSQE9UC0DplXszA4fWp6WgNHS0c-kF1NThAMEcI/edit

## Tài khoản đăng nhập khởi tạo sẵn

| Tên đăng nhập | Mật khẩu | Nhóm quyền | Phạm vi |
| :--- | :--- | :--- | :--- |
| `admin` | `admin123` | `ADMIN` (Quản trị viên Tổng) | Toàn bộ chi nhánh (`TONG`) |
| `ketoan_a` | `123456` | `KE_TOAN_CN` (Kế toán Chi nhánh) | Chi nhánh A (`CN_A`) |
| `sale_a` | `123456` | `SALE_CN` (Sale Chi nhánh) | Chi nhánh A (`CN_A`) |
| `ketoan_b` | `123456` | `KE_TOAN_CN` (Kế toán Chi nhánh) | Chi nhánh B (`CN_B`) |

## Lệnh cập nhật lại WebApp (Giữ nguyên URL Production)

```powershell
cd quan-ly-sale-thu-chi
npx -y @google/clasp push -f
npx -y @google/clasp deploy -i AKfycbwwx5ndhpUqDjDrBzAXXU2IrxBAWj8X2ob9b9uuXrwV-lRb1733LJD9ciEYkhR8t0we -d "Update"
```
