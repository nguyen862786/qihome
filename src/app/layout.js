import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata = {
  title: "QiHome.vn × OPPEIN — Nền Tảng Thiết Kế AI & Chuỗi Cung Ứng Nội Thất Toàn Cầu",
  description:
    "Hệ sinh thái công nghệ thiết kế AI, thư viện 3D OPPEIN thật 100%, nhập khẩu nguyên Container Flat-pack QR và đặc quyền cư dân Vinhomes & Đại lý toàn quốc.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
