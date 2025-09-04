### NISO Lucky Draw (Desktop + Web)

Ứng dụng quay số trúng thưởng được xây dựng bằng React và đóng gói thành ứng dụng desktop bằng Electron. Hỗ trợ quản lý quà tặng/sản phẩm, quay số, lịch sử, hiển thị hiệu ứng, phát âm thanh; lưu trữ ảnh cục bộ (IndexedDB) và upload ảnh lên Firebase Storage.

### Tính năng chính
- **Quay số trúng thưởng**: Màn hình quay số toàn màn hình, hiệu ứng và âm thanh (mp3 trong `src/assets`).
- **Quản lý sản phẩm/quà tặng**: Thêm/sửa/xóa, hiển thị danh sách (`src/components/Product*`, `src/pages/ProductPage.jsx`).
- **Lịch sử và người chơi**: Thành phần xem danh sách, kết quả (`src/components/History.jsx`, `src/components/ListUser.jsx`).
- **Lưu trữ ảnh cục bộ**: IndexedDB qua `idb` trong `src/db.js` (`setImage`, `getImage`, `deleteImage`).
- **Upload ảnh Firebase Storage**: Cấu hình trong `src/config.js`.
- **Ứng dụng Desktop**: Electron khởi chạy cửa sổ đăng nhập và cửa sổ chính toàn màn hình (`electron.js`).

### Kiến trúc & thư mục
- **Frontend (React)**: mã nguồn trong `src/` với routing tại `src/App.js`, entry `src/index.js`.
- **Tài nguyên**: `src/assets/` (ảnh, âm thanh, icon), `public/` (tệp tĩnh CRA).
- **Server tĩnh cho build web**: `app.js` phục vụ thư mục `build/` qua Express trên cổng 3000.
- **Electron**: `electron.js` chạy một server Express nội bộ và mở 2 cửa sổ:
  - `LoginWindow`: đăng nhập nội bộ (mặc định `admin` / `Niso@123`).
  - `MainWindow`: toàn màn hình, tải giao diện React đã build.
- **Đóng gói**: cấu hình `electron-builder` trong `package.json` tạo installer Windows (nsis).

### Yêu cầu môi trường
- Node.js 18+
- Yarn hoặc npm

### Cấu hình Firebase Storage
Tạo file `.env` ở thư mục gốc (cùng cấp `package.json`):

```
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_AUTH_DOMAIN=...
REACT_APP_FIREBASE_PROJECT_ID=...
REACT_APP_FIREBASE_STORAGE_BUCKET=...
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
REACT_APP_FIREBASE_APP_ID=...
```

`src/config.js` sẽ đọc các biến môi trường trên để khởi tạo Firebase và `imageDb`.

### Chạy phát triển (web)
1. Cài đặt phụ thuộc:
```
npm install
```
2. Chạy dev server CRA:
```
npm start
```
3. Mở trình duyệt tại `http://localhost:3000`.

### Chạy ứng dụng desktop (Electron) trong dev
Sau khi cài đặt phụ thuộc:
```
npm run electron
```
Electron sẽ chạy `electron.js`, mở màn hình đăng nhập, sau đó hiển thị giao diện khi đăng nhập thành công.

### Đóng gói ứng dụng desktop (Windows)
Tạo installer `.exe` bằng electron-builder:
```
npm run build
```
Kết quả sẽ xuất hiện trong thư mục `dist/` (ví dụ `NISO Lucky Draw Setup 0.1.4.exe`).

### Scripts trong package.json
- `start`: chạy React dev server (CRA)
- `electron`: chạy ứng dụng Electron (`electron .`)
- `build`: build installer Windows bằng `electron-builder`

### Bảo mật & lưu ý
- Màn hình đăng nhập Electron dùng thông tin mặc định: `admin` / `Niso@123`. Nên thay đổi trước khi phát hành.
- `app.js` bật một số header bảo mật cơ bản khi phục vụ `build/` qua HTTP.
- Không commit tệp `.env` chứa khóa Firebase.

### Công nghệ sử dụng
- React 18, React Router 6
- MUI, Ant Design, styled-components, react-icons
- Electron 34, electron-builder 25
- Firebase (Storage), idb (IndexedDB), xlsx, canvas-confetti

