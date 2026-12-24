# IPTV trên GitHub và Cloudflare Pages

## Triển khai

1. Giải nén ZIP. Tạo kho GitHub trống, nên chọn Private để hạn chế người xem mã nguồn. Chọn Add file → Upload files, kéo toàn bộ nội dung bên trong thư mục đã giải nén lên kho. Kiểm tra source.m3u8, backups.json, build.mjs, package.json, response.js và hai thư mục functions, public nằm ngay ở cấp gốc. Commit lên main.
2. Trong Cloudflare Dashboard, mở Workers & Pages → Create application → Pages → Connect to Git hoặc Import an existing Git repository. Cấp quyền cho kho vừa tạo và chọn kho đó. Dùng tích hợp Git để Cloudflare biên dịch Functions.
3. Chọn nhánh main, Framework preset là None, Build command là **node build.mjs && node test.mjs**, Build output directory là **public**. Để trống Root directory. Dùng Node.js 22 nếu cần chọn phiên bản (biến NODE_VERSION đặt là 22). Không cần khóa API. Bấm Save and Deploy.
4. Khi thành công, thay ten-du-an bằng tên miền thực tế. Trong SS IPTV, mở Cài đặt → Nội dung → Danh sách phát bên ngoài, thêm và lưu URL https://ten-du-an.pages.dev/playlist.m3u rồi làm mới danh sách.
5. Để kiểm tra mà không phát video, tải playlist về và mở bằng trình soạn thảo văn bản. Bản ban đầu có 69 kênh, chỉ VTV6 trỏ tới https://ten-du-an.pages.dev/live.m3u8?id=vtv6. Mở tệp này dưới dạng văn bản sẽ thấy hai dòng nguồn, chính trước, dự phòng sau. Địa chỉ thực tế tự đổi theo tên miền truy cập.

## Thêm hoặc bỏ nguồn dự phòng

Trên GitHub, mở backups.json và bấm biểu tượng bút chì. Mỗi mục có mã riêng chỉ gồm chữ thường không dấu, số và dấu gạch ngang. Mã này độc lập với tvg-id.

- Thêm nguồn cho VTV6 bằng cách đặt dấu phẩy sau chuỗi URL cuối trong backups, rồi thêm URL mới trong dấu ngoặc kép trước dấu ]. Không đặt dấu phẩy cuối danh sách.
- Thêm VTV1 bằng cách chèn đoạn dưới ngay trước dấu } cuối cùng của tệp hiện tại, bao gồm dấu phẩy đầu đoạn. Thay URL example.org bằng nguồn thật trước khi lưu.

~~~json
,
  "vtv1": {
    "primary": "https://vtvgolive-sctvdrm.vtvdigital.vn/manifest/vtv1/playlist_720p.m3u8",
    "backups": ["https://example.org/vtv1/media.m3u8"]
  }
~~~

- primary phải khớp đúng một dòng URL trong source.m3u8, kể cả tham số. Nếu đổi nguồn chính, sửa cả hai tệp. Không sửa data.js vì lệnh build tạo lại tệp này.
- Đặt "backups": [] để trả kênh về URL trực tiếp. Dùng {} để tắt toàn bộ dự phòng.
- Chọn Commit changes trên main. Chờ Cloudflare báo Success, rồi tải lại danh sách trong ứng dụng. Nếu build lỗi, xem nhật ký để kiểm tra dấu phẩy, URL trùng hoặc primary không khớp. Có thể kiểm tra cục bộ bằng node build.mjs rồi node test.mjs từ thư mục gốc với Node.js 22 trở lên.

## Giới hạn khi phát

Pages chỉ tạo văn bản playlist, không gọi thử, chuyển tiếp video hay theo dõi tình trạng nguồn. Thiết bị phát tự kết nối tới nguồn. Kho riêng tư vẫn có thể tạo trang công khai. Người có URL playlist có thể đọc các link và token bên trong.

HLS master liệt kê các biến thể. Trình phát có thể chọn bất kỳ nguồn nào, thử lại cùng nguồn hoặc dừng khi lỗi. Thứ tự không bảo đảm ưu tiên hay tự chuyển, kể cả khi đứng hình. Mở lại kênh có thể vẫn chọn nguồn cũ. Muốn ép dùng nguồn dự phòng, thay URL chính trong source.m3u8 bằng URL dự phòng và xóa mục tương ứng khỏi backups.json trong cùng lần cập nhật.

Nên dùng HLS media playlist có nội dung, codec và thời gian đồng bộ tương thích. Nguồn trả về một master khác, yêu cầu header riêng, bị giới hạn vùng, hết hạn hoặc chặn CORS có thể không phát được. BANDWIDTH=6000000 là giá trị ước tính chung trong functions/live.m3u8.js, chưa đo thực tế. Không có kiểm tra trực tuyến hay thử nghiệm trên TV.

[Tích hợp Git](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Pages Functions](https://developers.cloudflare.com/pages/functions/get-started/)

