import { useState } from "react";
import { NavLink } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "หน้าหลัก", sub: "Dashboard" },
  { to: "/dataset", label: "ข้อมูล", sub: "Dataset" },
  { to: "/model", label: "ตั้งค่าโมเดล", sub: "Model Config" },
  { to: "/experiments", label: "ทดลองเปรียบเทียบ", sub: "Experiments" },
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-4 py-3 transition-colors ${
      isActive
        ? "bg-white/15 text-white font-semibold"
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <>
      <div className="md:hidden flex items-center justify-between bg-gradient-to-r from-brand-blue to-brand-violet px-4 py-3 text-white">
        <span className="font-bold">NN Parameter Optimization</span>
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-md border border-white/40 px-3 py-1 text-sm"
          aria-label="เปิด/ปิดเมนู"
        >
          เมนู
        </button>
      </div>

      <aside
        className={`${open ? "block" : "hidden"} md:block md:w-64 w-full bg-gradient-to-b from-brand-blue to-brand-violet text-white md:min-h-screen shrink-0`}
      >
        <div className="hidden md:block px-5 pt-6 pb-4">
          <h1 className="text-lg font-bold leading-tight">Neural Network</h1>
          <p className="text-sm text-white/80">Parameter Optimization</p>
        </div>
        <nav className="flex flex-col gap-1 px-3 pb-6">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setOpen(false)}>
              <div className="text-sm font-medium">{item.label}</div>
              <div className="text-xs text-white/70">{item.sub}</div>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
