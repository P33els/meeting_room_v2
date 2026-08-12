import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CalendarDays,
  Users,
  Shield,
  Clock,
  Bell,
  Repeat,
  LayoutGrid,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: CalendarDays,
      title: "จองง่าย ใช้เร็ว",
      description:
        "เลือกห้อง เลือกเวลา กด 30-นาที slot ต่อเนื่องได้ ส่งคำขอจองในคลิกเดียว",
    },
    {
      icon: Shield,
      title: "ระบบอนุมัติ",
      description:
        "Manager/Admin ตรวจสอบและอนุมัติการจอง ป้องกันการจองซ้ำซ้อนอัตโนมัติ",
    },
    {
      icon: LayoutGrid,
      title: "ปฏิทินภาพรวม",
      description:
        "ดูตารางห้องประชุมทุกห้องในมุมมอง weekly calendar แบบ real-time",
    },
    {
      icon: Repeat,
      title: "จองซ้ำอัตโนมัติ",
      description:
        "จองห้องซ้ำรายสัปดาห์หรือทุก 2 สัปดาห์ ตั้งวันสิ้นสุดได้",
    },
    {
      icon: Bell,
      title: "แจ้งเตือนทันที",
      description:
        "รับการแจ้งเตือนเมื่อการจองได้รับอนุมัติ ถูกปฏิเสธ หรือใกล้ถึงเวลา",
    },
    {
      icon: Users,
      title: "จัดการทีม",
      description:
        "ระบบ 3 ระดับ: Admin จัดการทั้งหมด, Manager อนุมัติ, User จองห้อง",
    },
  ];

  return (
    <main className="min-h-screen bg-canvas">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-lg font-medium text-ink">MeetingHub</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                เข้าสู่ระบบ
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">เริ่มต้นใช้งาน</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent-purple/6 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/2 right-1/6 w-[300px] h-[300px] bg-accent-emerald/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-full mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4 text-primary-light" />
            <span className="text-sm text-primary-light font-medium">
              ระบบจองห้องประชุมอัจฉริยะ
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-medium text-ink leading-tight tracking-tight animate-slide-up">
            จองห้องประชุม
            <br />
            <span className="text-primary-light">ง่าย รวดเร็ว มีระบบ</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-ink-muted max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.1s" }}>
            จัดการห้องประชุมทั้งองค์กร ตรวจสอบตารางว่าง จองแบบ real-time
            พร้อมระบบอนุมัติและแจ้งเตือนอัตโนมัติ
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <Link href="/register">
              <Button size="lg" className="text-base px-8" icon={<ArrowRight className="h-5 w-5" />}>
                เริ่มต้นใช้งาน — ฟรี
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="secondary" size="lg" className="text-base px-8">
                เข้าสู่ระบบ
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-medium text-ink">
              ทุกอย่างที่ต้องการ
            </h2>
            <p className="mt-4 text-lg text-ink-muted max-w-xl mx-auto">
              ระบบจองห้องประชุมครบวงจร ออกแบบมาเพื่อองค์กรที่ต้องการความเป็นระเบียบ
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {features.map((feature, i) => (
              <Card
                key={feature.title}
                padding="lg"
                className="animate-slide-up"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="p-2.5 rounded-lg bg-primary/10 w-fit mb-4">
                  <feature.icon className="h-5 w-5 text-primary-light" />
                </div>
                <h3 className="text-base font-medium text-ink mb-1.5">
                  {feature.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 sm:py-28 border-t border-hairline">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-medium text-ink">
              ใช้งานง่าย 3 ขั้นตอน
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 sm:gap-6">
            {[
              {
                step: "01",
                title: "เลือกห้อง",
                desc: "ดูรายละเอียดห้อง ความจุ อุปกรณ์ และเลือกห้องที่เหมาะสม",
              },
              {
                step: "02",
                title: "เลือกวันเวลา",
                desc: "เลือกวันที่และ time slot 30 นาทีที่ต้องการ กดเลือกหลาย slot ต่อเนื่องได้",
              },
              {
                step: "03",
                title: "ส่งคำขอ",
                desc: "กรอกหัวข้อประชุม ส่งคำขอจอง รอ Manager อนุมัติ แจ้งเตือนอัตโนมัติ",
              },
            ].map((item, i) => (
              <div key={item.step} className="text-center sm:text-left">
                <span className="text-4xl font-medium text-primary/30">
                  {item.step}
                </span>
                <h3 className="text-lg font-medium text-ink mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-ink-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 border-t border-hairline">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-medium text-ink">
            พร้อมเริ่มใช้งาน?
          </h2>
          <p className="mt-4 text-lg text-ink-muted">
            สมัครใช้งานฟรี เริ่มจองห้องประชุมได้ทันที
          </p>
          <div className="mt-8">
            <Link href="/register">
              <Button size="lg" className="text-base px-10">
                สมัครใช้งานฟรี
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xs">M</span>
            </div>
            <span className="text-sm text-ink-muted">
              MeetingHub © {new Date().getFullYear()}
            </span>
          </div>
          <p className="text-xs text-ink-muted/60">
            Built with Next.js, Supabase & Cloudflare Turnstile
          </p>
        </div>
      </footer>
    </main>
  );
}
