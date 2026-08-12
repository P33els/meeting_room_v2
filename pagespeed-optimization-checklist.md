# 🔧 PageSpeed Optimization Checklist — Meeting Room V2

## 🔴 Priority 1 — ควรแก้ก่อน

### 1. แก้ `robots.txt`

**ปัญหา**
- SEO ตรวจพบว่า `robots.txt` ไม่ถูกต้อง
- พบข้อผิดพลาดประมาณ **31 errors**
- อาจส่งผลต่อการ Crawl และ Index ของ Search Engine

**ไฟล์ที่ควรตรวจสอบ**

```text
/public/robots.txt
```

**ตัวอย่างพื้นฐาน**

```txt
User-agent: *
Allow: /

Sitemap: https://meeting-room-v2.vercel.app/sitemap.xml
```

> ⚠️ ถ้ามีหน้า Admin / Dashboard / Private pages ควรกำหนด `Disallow` ให้เหมาะสมก่อนนำไปใช้จริง

---

### 2. แก้ Color Contrast

**ปัญหา**

> Background and foreground colors do not have a sufficient contrast ratio.

Lighthouse พบว่าสีข้อความกับสีพื้นหลังบางจุดมี Contrast ต่ำเกินไป

**เป้าหมาย WCAG**

| ประเภทข้อความ | Contrast ขั้นต่ำ |
|---|---:|
| Text ปกติ | `4.5:1` |
| Text ขนาดใหญ่ | `3:1` |

**ตัวอย่างที่ควรหลีกเลี่ยง**

```css
color: #777;
background: #fff;
```

**ตัวอย่างที่อ่านง่ายขึ้น**

```css
color: #333;
background: #fff;
```

สำหรับ Dark Mode:

```css
color: #e5e5e5;
background: #111;
```

**เป้าหมาย**

```text
Accessibility: 93 → 100
```

---

### 3. เพิ่ม `<main>` Landmark

**ปัญหา**

```text
Document does not have a main landmark.
```

เว็บไซต์ควรมี `<main>` สำหรับเนื้อหาหลักของหน้า

**ไม่ควร**

```html
<body>
    <div>
        <!-- Main content -->
    </div>
</body>
```

**ควร**

```html
<body>
    <header>
        <!-- Header -->
    </header>

    <main>
        <!-- Main content -->
    </main>

    <footer>
        <!-- Footer -->
    </footer>
</body>
```

ถ้าใช้ Next.js / React:

```jsx
export default function Home() {
    return (
        <>
            <header>
                {/* Header */}
            </header>

            <main>
                {/* Page content */}
            </main>

            <footer>
                {/* Footer */}
            </footer>
        </>
    );
}
```

---

## 🟡 Priority 2 — ควร Optimize เพิ่ม

### 4. ลด Unused JavaScript

**Lighthouse รายงาน**

```text
Reduce unused JavaScript
Estimated savings: 29 KiB
```

หมายความว่ามี JavaScript ที่ถูกส่งไป Browser แต่ไม่ได้ถูกใช้งานทั้งหมด

**สิ่งที่ควรตรวจสอบ**

- Import library ที่ใหญ่เกินความจำเป็น
- Component ที่ไม่จำเป็นต้องเป็น Client Component
- JavaScript ที่โหลดตั้งแต่หน้าแรกทั้งที่ใช้เฉพาะบางหน้า
- Package ที่สามารถโหลดแบบ dynamic ได้

ตัวอย่าง Next.js:

```jsx
import dynamic from "next/dynamic";

const HeavyComponent = dynamic(
    () => import("./HeavyComponent"),
    {
        loading: () => <p>Loading...</p>
    }
);
```

**เป้าหมาย**

```text
Unused JavaScript
29 KiB → ลดลงให้มากที่สุด
```

---

### 5. ลด Legacy JavaScript

**Lighthouse รายงาน**

```text
Legacy JavaScript
Estimated savings: 14 KiB
```

มี JavaScript บางส่วนที่ถูกส่งในรูปแบบสำหรับ Browser รุ่นเก่า

**สิ่งที่ควรตรวจสอบ**

- Package เก่าที่ใช้งาน
- Polyfill ที่ไม่จำเป็น
- Dependency ที่ไม่ได้อัปเดต
- Library ที่ส่ง JavaScript เกินความจำเป็น

**เป้าหมาย**

```text
Legacy JavaScript
14 KiB → ลดลง
```

> 14 KiB ถือว่าไม่เยอะ จึงไม่จำเป็นต้องให้ความสำคัญเท่ากับ `robots.txt`

---

### 6. ลด Render-blocking Requests

**Lighthouse รายงาน**

```text
Render-blocking requests
```

หมายถึง Browser ต้องรอ resource บางตัวก่อนจึงจะแสดงหน้าได้เต็มที่

**สิ่งที่ควรตรวจสอบ**

- CSS
- Fonts
- External scripts
- Third-party scripts

ถ้าใช้ Google Fonts ใน Next.js ควรพิจารณา `next/font`

ตัวอย่าง:

```jsx
import { Inter } from "next/font/google";

const inter = Inter({
    subsets: ["latin"],
});
```

นำไปใช้:

```jsx
<body className={inter.className}>
    {children}
</body>
```

---

## 🟢 Priority 3 — ไว้ทีหลัง

### 7. `llms.txt`

Lighthouse รายงาน:

```text
llms.txt does not follow recommendations
```

เกี่ยวข้องกับ **Agentic Browsing / AI Agents**

ไม่ใช่ปัญหาหลักของ Performance หรือ SEO ทั่วไป

ถ้าไม่ได้ตั้งใจทำเว็บไซต์ให้ AI Agent เข้ามาอ่านหรือใช้งานโดยเฉพาะ สามารถพักไว้ก่อนได้

---

# 📋 Checklist

## 🔴 ต้องทำ

- [ ] แก้ `robots.txt`
- [ ] แก้ Color Contrast
- [ ] เพิ่ม `<main>` Landmark

## 🟡 ควรทำ

- [ ] ลด Unused JavaScript — ประมาณ `29 KiB`
- [ ] ลด Legacy JavaScript — ประมาณ `14 KiB`
- [ ] ตรวจสอบ Render-blocking Requests

## 🟢 ไว้ทีหลัง

- [ ] ปรับ `llms.txt`

---

# 🎯 เป้าหมายหลังแก้

| Category | ปัจจุบัน | เป้าหมาย |
|---|---:|---:|
| ⚡ Performance | 🟢 ดีมาก | 🟢 รักษาไว้ |
| ♿ Accessibility | **93** | **100** |
| 🛡️ Best Practices | **100** | **100** |
| 🔎 SEO | **91** | **100** |
| 🤖 Agentic Browsing | **2/3** | **3/3** (ถ้าต้องการ) |

## ⭐ ลำดับที่แนะนำ

```text
1. robots.txt
       ↓
2. Color Contrast
       ↓
3. <main> Landmark
       ↓
4. Unused JavaScript
       ↓
5. Legacy JavaScript
       ↓
6. Render-blocking Requests
       ↓
7. llms.txt
```

---

## 📊 Performance ปัจจุบัน

ค่าจาก PageSpeed ที่ตรวจได้:

| Metric | ค่า | สถานะ |
|---|---:|---|
| First Contentful Paint (FCP) | **0.2s** | 🟢 ดีมาก |
| Largest Contentful Paint (LCP) | **0.5s** | 🟢 ดีมาก |
| Total Blocking Time (TBT) | **30ms** | 🟢 ดีมาก |
| Cumulative Layout Shift (CLS) | **0** | 🟢 ดีมาก |
| Speed Index | **0.4s** | 🟢 ดีมาก |

### สรุป

**ไม่ควรโฟกัสการปรับ Performance หนัก ๆ ในตอนนี้** เพราะค่าความเร็วดีมากอยู่แล้ว

ให้เน้น:

1. **SEO — `robots.txt`**
2. **Accessibility — Color Contrast**
3. **Accessibility — `<main>` Landmark**
4. **ลด JavaScript ที่ไม่ได้ใช้งาน**
5. **ตรวจสอบ Render-blocking Requests**

แล้วค่อยกลับไปทดสอบ PageSpeed Insights อีกครั้ง
