import Link from "next/link";
import { Logo } from "../components/IsLogo";

/* 404 مخصصة بهوية الموقع: الشعار الأزرق نفسه (Concept 04،
   بألوان الأكسنت زي باقي الموقع)، عنوان واضح، وزرار يرجّع
   للرئيسية. قبلها كان أي مسار مش موجود بيعرض صفحة 404 البيضا
   الافتراضية بتاعة Next.js من غير شعار ولا رابط رجوع. */
export default function NotFound() {
  return (
    <main
      dir="rtl"
      className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 py-10 text-center"
    >
      <Logo size={72} />
      <h1 className="text-[26px] font-bold leading-snug">الصفحة مش موجودة</h1>
      <p className="max-w-sm text-sm leading-relaxed text-[var(--dim)]">
        الرابط اللي فتحته مش موجود أو اتنقل — ارجع للرئيسية وكمّل من
        هناك.
      </p>
      <Link
        href="/"
        className="lux-btn rounded-full bg-[var(--accent)] px-6 py-3 text-[15px] font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-strong)]"
      >
        رجوع للرئيسية
      </Link>
    </main>
  );
}
