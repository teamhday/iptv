# SCTV • Cài trên dự án sctvb hiện có

1. Giải nén, kéo nguyên thư mục sctv-app vào GitHub → teamhday/iptv → Add file → Upload files. Commit vào main. Kiểm tra đường dẫn sctv-app/sctv.m3u8. Giữ nguyên tệp cũ bên ngoài thư mục. Nên để kho riêng tư.
2. GitHub → Settings tài khoản → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Chọn chủ kho teamhday, Only select repositories → iptv, Repository permissions → Contents → Read and write. Đặt ngày hết hạn và lưu token ở nơi an toàn. Token có quyền ghi cả kho. Không gửi vào chat, không đưa vào mã nguồn. Nhánh main phải cho phép ghi trực tiếp.
3. Cloudflare → Workers & Pages → sctvb → Settings → Variables and Secrets. Chỉ đặt ở Production. Thêm GH_REPO dạng Text, giá trị teamhday/iptv. Thêm GH_TOKEN dạng Secret chứa token vừa tạo. Thêm ADMIN_KEY dạng Secret chứa mã riêng đúng 8 chữ số hoặc ít nhất 20 ký tự ASCII, nên dùng 32 ký tự chữ và số từ trình quản lý mật khẩu. Không dùng token làm mã đăng nhập. Không đặt bí mật ở Preview.
4. Trong Settings → Builds & deployments hoặc Build configuration, chọn nhánh main, Root directory là sctv-app, Build command là node build.mjs && node test.mjs, Build output directory là dist, Framework preset là None. Lưu và vào Deployments → Retry deployment cho bản mới nhất. Nếu có bộ lọc đường dẫn build, cho phép sctv-app/**. Chờ Success. Không tạo dự án Pages khác.
5. Mở https://sctvb.pages.dev/ và nhập ADMIN_KEY. Chọn kênh, dán URL mới và lưu. Trang đọc bản mới nhất trên GitHub, sửa một dòng trong sctv-app/sctv.m3u8 và tạo commit. Đợi lần triển khai mới thành công rồi mở lại kênh. Nếu có xung đột, đăng xuất rồi mở lại danh sách. Nếu token hết hạn, thay GH_TOKEN và triển khai lại. Thay đổi được lưu trong lịch sử Git.
6. SS IPTV dùng https://sctvb.pages.dev/playlist.m3u. Mỗi dòng phát là URL Cloudflare chuyển hướng 302 khi mở. Đổi link nguồn không làm đổi URL kênh. Đổi tên kênh sẽ đổi URL nên cần làm mới danh sách. Tên kênh phải khác nhau. Giữ nguyên metadata và chỉ thay URL nguồn qua trang quản lý.
7. Playlist và link chuyển hướng công khai. Người xem có thể thấy nguồn khi theo chuyển hướng. Mã quản trị chỉ bảo vệ thao tác đọc danh sách gốc và cập nhật trong giao diện. Không có dò nguồn, tự dự phòng hay proxy video. Thiết bị phải hỗ trợ chuyển hướng và truy cập được nguồn. Nếu TV loading, thử một kênh trước khi thay hàng loạt.
8. Để quay lại bản trước, khôi phục cấu hình build cũ (Root để trống, output public, lệnh build như trên), rồi triển khai lại. Các tệp cũ chưa bị ghi đè.

Tài liệu
https://developers.cloudflare.com/pages/functions/advanced-mode/
https://developers.cloudflare.com/pages/functions/bindings/
https://docs.github.com/en/rest/repos/contents
