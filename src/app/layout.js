import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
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
      className={`${sans.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
