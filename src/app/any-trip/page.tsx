
"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  Zap,
  Navigation,
  Bell,
  UserRound,
  Car,
} from "lucide-react";

type VehicleType =
  | "bike" | "cng" | "car" | "microbus" | "bus"
  | "helicopter" | "air" | "ambulance"
  | "ship" | "launch" | "speedboat" | "boat"
  | "delivery-van" | "covered-van" | "pickup"
  | "truck" | "refrigerated-van";

type Service = {
  title: string;
  subtitle: string;
  type: VehicleType;
  href: string;
  badge: string;
  group: string;
  accent: string;
};

const services: Service[] = [
  {
    title: "Bike",
    subtitle: "দ্রুত ছোট যাত্রা",
    type: "bike",
    href: "/any-trip/ride-share?type=bike",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-cyan-500 to-blue-500",
  },
  {
    title: "CNG",
    subtitle: "শহরের যাতায়াত",
    type: "cng",
    href: "/any-trip/ride-share?type=cng",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-emerald-500 to-teal-500",
  },
  {
    title: "Car",
    subtitle: "আরামদায়ক যাত্রা",
    type: "car",
    href: "/any-trip/ride-share?type=car",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-violet-500 to-indigo-500",
  },
  {
    title: "Microbus",
    subtitle: "পরিবার ও গ্রুপ",
    type: "microbus",
    href: "/any-trip/ride-share?type=microbus",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-orange-500 to-amber-500",
  },
  {
    title: "Bus",
    subtitle: "দূরপাল্লার যাত্রা",
    type: "bus",
    href: "/any-trip/ride-share?type=bus",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-blue-500 to-indigo-500",
  },
  {
    title: "Helicopter",
    subtitle: "বিশেষ যাত্রা",
    type: "helicopter",
    href: "/any-trip/ride-share?type=helicopter",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-fuchsia-500 to-purple-500",
  },
  {
    title: "Air Travel",
    subtitle: "বিমান ভ্রমণ",
    type: "air",
    href: "/any-trip/ride-share?type=air",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-sky-500 to-cyan-500",
  },
  {
    title: "Ambulance",
    subtitle: "জরুরি সেবা",
    type: "ambulance",
    href: "/any-trip/ride-share?type=ambulance",
    badge: "জরুরি",
    group: "যাত্রী পরিবহন",
    accent: "from-red-500 to-rose-600",
  },
  {
    title: "Ship",
    subtitle: "সমুদ্র ও নদীপথ",
    type: "ship",
    href: "/any-trip/ride-share?type=ship",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-blue-500 to-cyan-500",
  },
  {
    title: "Launch",
    subtitle: "নদীপথে যাত্রা",
    type: "launch",
    href: "/any-trip/ride-share?type=launch",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-teal-500 to-emerald-500",
  },
  {
    title: "Speed Boat",
    subtitle: "দ্রুত নৌযাত্রা",
    type: "speedboat",
    href: "/any-trip/ride-share?type=speedboat",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-cyan-500 to-blue-600",
  },
  {
    title: "Boat",
    subtitle: "স্থানীয় নৌযাত্রা",
    type: "boat",
    href: "/any-trip/ride-share?type=boat",
    badge: "যাত্রী",
    group: "যাত্রী পরিবহন",
    accent: "from-amber-500 to-orange-500",
  },
  {
    title: "Delivery Van",
    subtitle: "পণ্য ডেলিভারি",
    type: "delivery-van",
    href: "/any-trip/parcel?type=delivery-van",
    badge: "পণ্য",
    group: "পণ্য পরিবহন",
    accent: "from-orange-500 to-red-500",
  },
  {
    title: "Covered Van",
    subtitle: "নিরাপদ পণ্য পরিবহন",
    type: "covered-van",
    href: "/any-trip/parcel?type=covered-van",
    badge: "পণ্য",
    group: "পণ্য পরিবহন",
    accent: "from-indigo-500 to-blue-600",
  },
  {
    title: "Pickup",
    subtitle: "ছোট ও মাঝারি মালামাল",
    type: "pickup",
    href: "/any-trip/parcel?type=pickup",
    badge: "পণ্য",
    group: "পণ্য পরিবহন",
    accent: "from-amber-500 to-orange-600",
  },
  {
    title: "Truck",
    subtitle: "বড় পণ্য পরিবহন",
    type: "truck",
    href: "/any-trip/parcel?type=truck",
    badge: "পণ্য",
    group: "পণ্য পরিবহন",
    accent: "from-slate-500 to-slate-700",
  },
  {
    title: "Refrigerated Van",
    subtitle: "তাপমাত্রা নিয়ন্ত্রিত পণ্য",
    type: "refrigerated-van",
    href: "/any-trip/parcel?type=refrigerated-van",
    badge: "পণ্য",
    group: "পণ্য পরিবহন",
    accent: "from-cyan-500 to-blue-600",
  },
];

/* Colorful vehicle illustrations */
function VehicleArt({ type }: { type: VehicleType }) {
  const wheel = (cx: number, cy: number, r = 7) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#172033" />
      <circle cx={cx} cy={cy} r={r * 0.53} fill="#dbeafe" />
      <circle cx={cx} cy={cy} r={r * 0.22} fill="#64748b" />
    </g>
  );

  const glass = "#b9edff";
  const dark = "#24334b";

  return (
    <svg
      viewBox="0 0 120 80"
      className="h-full w-full drop-shadow-lg"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={type + " vehicle illustration"}
    >
      <ellipse cx="60" cy="70" rx="45" ry="4" fill="#020617" opacity=".3" />

      {type === "bike" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 58 L37 38 L56 54 L77 36 L96 58" stroke={dark} strokeWidth="4" />
          <path d="M37 38 L55 38 L64 54 L46 54 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M52 35 L67 30 L82 37 L75 45 L57 44 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
          <path d="M65 30 L78 26 L88 30 L82 36 L69 36 Z" fill={glass} stroke="#334155" strokeWidth="2" />
          <path d="M32 38 L27 31 L20 31 M82 37 L91 29 L98 29" stroke="#cbd5e1" strokeWidth="3" />
          <path d="M48 29 L58 25 L69 28" stroke="#334155" strokeWidth="3" />
          <circle cx="24" cy="58" r="10" fill="#111827" stroke="#d1d5db" strokeWidth="3" />
          <circle cx="96" cy="58" r="10" fill="#111827" stroke="#d1d5db" strokeWidth="3" />
          <circle cx="24" cy="58" r="3" fill="#94a3b8" />
          <circle cx="96" cy="58" r="3" fill="#94a3b8" />
          <path d="M55 27 L61 16 L70 16" stroke="#f8fafc" strokeWidth="3" />
          <circle cx="71" cy="16" r="3" fill="#fbbf24" />
        </g>
      )}

      {type === "cng" && (
        <g strokeLinejoin="round">
          <path d="M18 55 L23 34 Q25 28 33 28 H84 Q94 28 98 38 L103 55 Q104 62 96 63 H25 Q16 63 18 55Z" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" />
          <path d="M31 32 H80 L88 48 H27 Z" fill="#bbf7d0" stroke="#166534" strokeWidth="2" />
          <path d="M59 32 V48" stroke="#166534" strokeWidth="2" />
          <path d="M20 52 H101" stroke="#facc15" strokeWidth="4" />
          <path d="M24 57 H97" stroke="#f8fafc" strokeWidth="2" />
          <circle cx="34" cy="63" r="8" fill="#172033" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="85" cy="63" r="8" fill="#172033" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="102" cy="51" r="3" fill="#fef08a" />
          <path d="M13 39 L20 36 L20 47 L13 47Z" fill="#facc15" />
        </g>
      )}

      {(type === "car" || type === "ambulance") && (
        <g strokeLinejoin="round">
          <path d="M16 53 L22 42 L36 39 L48 25 Q51 21 59 21 H79 Q86 21 91 29 L102 43 L106 54 V62 H14 V56Z" fill={type === "ambulance" ? "#f8fafc" : "#7c3aed"} stroke={type === "ambulance" ? "#94a3b8" : "#4c1d95"} strokeWidth="2.5" />
          <path d="M39 39 L51 25 H76 Q81 25 85 32 L91 40Z" fill={glass} stroke="#334155" strokeWidth="2" />
          <path d="M62 26 V39" stroke="#64748b" strokeWidth="2" />
          {type === "ambulance" ? (
            <>
              <path d="M18 49 H103" stroke="#ef4444" strokeWidth="6" />
              <path d="M57 46 V57 M51 51.5 H63" stroke="#ef4444" strokeWidth="4" />
              <rect x="50" y="15" width="20" height="5" rx="2" fill="#ef4444" />
            </>
          ) : (
            <path d="M20 48 H102" stroke="#c4b5fd" strokeWidth="3" />
          )}
          <circle cx="34" cy="61" r="9" fill="#172033" stroke="#dbeafe" strokeWidth="3" />
          <circle cx="87" cy="61" r="9" fill="#172033" stroke="#dbeafe" strokeWidth="3" />
          <circle cx="104" cy="49" r="3" fill="#fef08a" />
        </g>
      )}

      {type === "microbus" && (
        <g strokeLinejoin="round">
          <path d="M13 29 Q13 23 21 23 H91 Q101 23 105 34 L108 59 H12Z" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
          <path d="M21 28 H91 Q97 28 99 36 L101 43 H18 V32 Q18 28 21 28Z" fill={glass} stroke="#7c2d12" strokeWidth="2" />
          <path d="M37 28 V44 M57 28 V44 M77 28 V44" stroke="#64748b" strokeWidth="2" />
          <path d="M13 48 H107" stroke="#fef3c7" strokeWidth="3" />
          {wheel(32, 61, 8)}
          {wheel(88, 61, 8)}
          <path d="M104 48 H110" stroke="#fef08a" strokeWidth="4" />
        </g>
      )}

      {type === "bus" && (
        <g strokeLinejoin="round">
          <path d="M13 19 Q13 14 22 14 H93 Q105 14 107 27 V60 H12 V23Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
          <path d="M19 20 H98 V39 H19Z" fill={glass} stroke="#1e40af" strokeWidth="2" />
          <path d="M35 20 V39 M52 20 V39 M69 20 V39 M86 20 V39" stroke="#64748b" strokeWidth="2" />
          <path d="M13 45 H107" stroke="#facc15" strokeWidth="5" />
          <path d="M20 51 H100" stroke="#bfdbfe" strokeWidth="2" />
          {wheel(31, 61, 8)}
          {wheel(88, 61, 8)}
          <circle cx="105" cy="48" r="3" fill="#fef08a" />
        </g>
      )}

      {type === "helicopter" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 45 Q30 27 53 28 H76 Q91 29 96 43 L88 55 H38 Q28 54 28 45Z" fill="#a855f7" stroke="#581c87" strokeWidth="2.5" />
          <path d="M62 30 Q76 30 82 43 H61Z" fill={glass} stroke="#334155" strokeWidth="2" />
          <path d="M28 40 L13 35 L10 39 L29 48" fill="#c084fc" stroke="#581c87" strokeWidth="2" />
          <path d="M47 26 V19 M25 19 H95 M60 19 V11" stroke="#e2e8f0" strokeWidth="3" />
          <path d="M45 56 L40 64 M78 56 L84 64 M34 65 H91" stroke="#cbd5e1" strokeWidth="3" />
          <path d="M88 42 L105 36 L109 40 L94 48" fill="#7e22ce" />
          <circle cx="108" cy="38" r="3" fill="#fbbf24" />
        </g>
      )}

      {type === "air" && (
        <g strokeLinejoin="round">
          <path d="M59 8 Q65 8 68 22 L108 46 Q112 51 105 53 L69 44 L67 65 L83 72 L80 76 L58 68 L37 76 L34 72 L50 65 L48 44 L13 53 Q6 51 11 46 L50 22 Q53 8 59 8Z" fill="#38bdf8" stroke="#075985" strokeWidth="2.5" />
          <path d="M58 12 L62 12 L64 43 L56 43Z" fill="#e0f2fe" />
          <path d="M54 48 L64 48" stroke="#075985" strokeWidth="2" />
          <path d="M57 21 L61 21 M57 28 L62 28 M57 35 L63 35" stroke="#075985" strokeWidth="2" />
        </g>
      )}

      {type === "ship" && (
        <g strokeLinejoin="round">
          <path d="M16 48 H106 L91 65 H33 L16 48Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
          <path d="M34 29 H85 L94 48 H26Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
          <path d="M43 19 H78 V29 H43Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          <path d="M51 19 V12 H72 V19" fill="#dbeafe" stroke="#64748b" strokeWidth="2" />
          <path d="M35 37 H85 M45 29 V46 M61 29 V46 M77 29 V46" stroke="#94a3b8" strokeWidth="2" />
          <path d="M10 68 Q24 61 38 68 T66 68 T94 68 T116 68" stroke="#38bdf8" strokeWidth="3" />
          <path d="M12 74 Q26 67 40 74 T68 74 T96 74 T118 74" stroke="#0ea5e9" strokeWidth="2" />
        </g>
      )}

      {type === "launch" && (
        <g strokeLinejoin="round">
          <path d="M12 49 H108 L94 65 H27 L12 49Z" fill="#0f766e" stroke="#134e4a" strokeWidth="2.5" />
          <path d="M29 30 H92 L101 49 H20Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
          <path d="M39 20 H82 V30 H39Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
          <path d="M45 23 H55 V29 H45Z M61 23 H72 V29 H61Z" fill={glass} />
          <path d="M30 38 H91 M44 31 V47 M60 31 V47 M77 31 V47" stroke="#94a3b8" strokeWidth="2" />
          <path d="M8 69 Q22 62 36 69 T64 69 T92 69 T120 69" stroke="#38bdf8" strokeWidth="3" />
        </g>
      )}

      {type === "speedboat" && (
        <g strokeLinejoin="round">
          <path d="M12 48 L108 42 L91 64 H35 L12 48Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          <path d="M36 28 H82 L96 44 H28Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
          <path d="M45 30 H78 L86 42 H37Z" fill={glass} stroke="#0369a1" strokeWidth="2" />
          <path d="M58 27 V19 H72 V27" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <path d="M8 68 Q25 61 42 68 T76 68 T110 68" stroke="#38bdf8" strokeWidth="3" />
          <path d="M14 74 Q29 68 44 74 T74 74 T108 74" stroke="#0ea5e9" strokeWidth="2" />
        </g>
      )}

      {type === "boat" && (
        <g strokeLinejoin="round">
          <path d="M15 48 H105 L85 66 H35 L15 48Z" fill="#92400e" stroke="#451a03" strokeWidth="2.5" />
          <path d="M28 46 Q58 38 92 46" stroke="#fbbf24" strokeWidth="4" />
          <path d="M59 12 V47" stroke="#854d0e" strokeWidth="3" />
          <path d="M57 16 L30 43 H57Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          <path d="M62 19 L87 43 H62Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
          <path d="M8 69 Q23 62 38 69 T68 69 T98 69 T120 69" stroke="#38bdf8" strokeWidth="3" />
        </g>
      )}

      {(type === "delivery-van" || type === "refrigerated-van") && (
        <g strokeLinejoin="round">
          <path d="M13 25 H77 V59 H13Z" fill={type === "refrigerated-van" ? "#e0f2fe" : "#f97316"} stroke="#334155" strokeWidth="2.5" />
          <path d="M77 36 H96 L107 49 V59 H77Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
          <path d="M84 39 H95 L102 48 H84Z" fill={glass} stroke="#334155" strokeWidth="2" />
          {type === "refrigerated-van" && (
            <path d="M43 34 V51 M34 42 H52 M37 36 L49 48 M49 36 L37 48" stroke="#0ea5e9" strokeWidth="2.5" />
          )}
          {wheel(32, 61, 8)}
          {wheel(88, 61, 8)}
          <path d="M13 53 H106" stroke="#facc15" strokeWidth="3" />
        </g>
      )}

      {type === "covered-van" && (
        <g strokeLinejoin="round">
          <path d="M10 20 H79 V59 H10Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <path d="M79 37 H96 L107 49 V59 H79Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
          <path d="M85 40 H95 L102 49 H85Z" fill={glass} stroke="#334155" strokeWidth="2" />
          <path d="M17 27 H72 M17 34 H72 M17 41 H72" stroke="#94a3b8" strokeWidth="2" />
          {wheel(30, 61, 8)}
          {wheel(89, 61, 8)}
          <path d="M12 53 H106" stroke="#facc15" strokeWidth="3" />
        </g>
      )}

      {type === "pickup" && (
        <g strokeLinejoin="round">
          <path d="M12 37 H55 V55 H12Z" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
          <path d="M55 43 H88 L104 53 V60 H55Z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
          <path d="M65 44 H86 L97 53 H65Z" fill={glass} stroke="#334155" strokeWidth="2" />
          <path d="M15 32 H51 V37 H15Z" fill="#92400e" />
          {wheel(31, 61, 8)}
          {wheel(85, 61, 8)}
          <path d="M13 54 H104" stroke="#fff7ed" strokeWidth="2" />
        </g>
      )}

      {type === "truck" && (
        <g strokeLinejoin="round">
          <path d="M8 20 H75 V58 H8Z" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
          <path d="M75 36 H95 L109 50 V59 H75Z" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
          <path d="M82 39 H94 L103 50 H82Z" fill={glass} stroke="#334155" strokeWidth="2" />
          <path d="M15 27 H68 V48 H15Z" fill="#94a3b8" />
          {wheel(28, 61, 8)}
          {wheel(82, 61, 8)}
          {wheel(101, 61, 7)}
          <path d="M8 53 H108" stroke="#facc15" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}

export default function AnyTripPage() {
  return (
    <main className="min-h-screen bg-slate-950 pb-16 text-white sm:pb-0">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/95 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-3 sm:h-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 transition hover:bg-white/10"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-sm font-black sm:text-lg">
                  ANY TRIP
                </h1>
                <span className="rounded-full bg-cyan-400/10 px-1.5 py-0.5 text-[6px] font-black text-cyan-300 sm:px-2 sm:text-[8px]">
                  SMART MOBILITY
                </span>
              </div>
              <p className="truncate text-[7px] text-slate-400 sm:text-[10px]">
                Passenger ও Goods Transport এক জায়গায়
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[9px] font-black text-slate-200 hover:bg-white/10"
            >
              Home
            </Link>
            <Link
              href="/my-account"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5"
              aria-label="Account"
            >
              <UserRound className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-1 sm:hidden">
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5"
            >
              <Bell className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/my-account"
              aria-label="Account"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5"
            >
              <UserRound className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950 via-slate-950 to-orange-950" />
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid items-center gap-5 lg:grid-cols-[1fr_330px]">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-orange-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span className="text-[7px] font-black uppercase tracking-[0.2em] sm:text-[9px]">
                  Shromobazar Smart Mobility
                </span>
              </div>

              <h2 className="text-3xl font-black leading-[1.05] sm:text-5xl">
                MOVE
                <span className="text-orange-400"> FASTER.</span>
                <br />
                GO
                <span className="text-cyan-400"> FARTHER.</span>
              </h2>

              <p className="mt-3 max-w-xl text-[10px] leading-5 text-slate-400 sm:text-sm sm:leading-6">
                যাত্রী পরিবহন থেকে পণ্য পরিবহন—আপনার প্রয়োজনের
                গাড়ি নির্বাচন করুন এবং সহজেই ভাড়া নিন।
              </p>

              <div className="mt-5 max-w-xl rounded-xl border border-white/10 bg-black/25 p-3 backdrop-blur-md sm:rounded-2xl">
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-cyan-400" />
                    <div className="min-w-0">
                      <p className="text-[7px] font-bold uppercase text-slate-500">
                        Pickup Location
                      </p>
                      <p className="truncate text-[10px] font-bold text-white">
                        আপনার বর্তমান অবস্থান
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-2.5">
                    <Navigation className="h-4 w-4 shrink-0 text-orange-400" />
                    <div className="min-w-0">
                      <p className="text-[7px] font-bold uppercase text-slate-500">
                        Destination
                      </p>
                      <p className="truncate text-[10px] font-bold text-white">
                        কোথায় যেতে চান?
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/any-trip/ride-share"
                  className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-3 py-2.5 text-[9px] font-black text-white shadow-lg transition hover:bg-orange-400"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  GPS ও গাড়ি খুঁজুন
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* HERO SIDE PANEL */}
            <div className="relative hidden lg:block">
              <div className="relative mx-auto h-52 w-full max-w-[320px] overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-500/10 via-white/[0.03] to-orange-500/10 p-4 shadow-2xl">
                <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-cyan-300/20" />
                <div className="absolute left-7 top-8 h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.8)]" />
                <div className="absolute bottom-12 right-10 h-3 w-3 rounded-full bg-orange-400 shadow-[0_0_18px_rgba(251,146,60,0.8)]" />
                <div className="absolute left-10 top-1/2 h-px w-48 rotate-[18deg] bg-gradient-to-r from-cyan-400/60 via-white/20 to-orange-400/60" />

                <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/10 bg-slate-950/80 p-3 backdrop-blur-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[7px] uppercase tracking-widest text-slate-500">
                        SHROMOBAZAR ANY TRIP
                      </p>
                      <p className="mt-1 text-xs font-black">
                        Your journey starts here
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500">
                      <Car className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.18em] text-cyan-400 sm:text-[9px]">
              Select Your Service
            </p>
            <h2 className="mt-1 text-base font-black sm:text-xl">
              আপনার প্রয়োজনের সেবা
            </h2>
            <p className="mt-1 text-[9px] text-slate-400 sm:text-xs">
              বাহন নির্বাচন করে ভাড়া ও বুকিংয়ের পরবর্তী ধাপে যান।
            </p>
          </div>

          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[8px] font-bold text-slate-400">
            {services.length} Services
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
          <section className="space-y-6">
            {["যাত্রী পরিবহন", "পণ্য পরিবহন"].map((group) => (
              <div key={group}>
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-cyan-400" />
                  <h3 className="text-sm font-black text-white sm:text-base">
                    {group}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                  {services
                    .filter((service) => service.group === group)
                    .map((service) => (
                      <Link
                        key={service.title}
                        href={service.href}
                        className="group relative flex min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-white/10 bg-white/[0.055] p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-white/10 hover:shadow-xl sm:gap-3 sm:rounded-2xl sm:p-3"
                      >
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${service.accent} p-0.5 shadow-lg sm:h-14 sm:w-14 sm:rounded-xl`}
                        >
                          <div className="flex h-full w-full items-center justify-center rounded-md bg-slate-950/10">
                            <VehicleArt type={service.type} />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <h4 className="truncate text-[10px] font-black text-white sm:text-xs">
                              {service.title}
                            </h4>
                          </div>

                          <p className="mt-0.5 truncate text-[8px] text-slate-400 sm:text-[9px]">
                            {service.subtitle}
                          </p>

                          <div className="mt-1.5 flex items-center justify-between gap-1">
                            <span className="text-[8px] font-bold text-cyan-400">
                              Select & Hire
                            </span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" />
                          </div>
                        </div>

                        <span className="absolute right-1.5 top-1.5 rounded-full border border-white/10 bg-black/20 px-1.5 py-0.5 text-[6px] font-bold text-slate-400">
                          {service.badge}
                        </span>
                      </Link>
                    ))}
                </div>
              </div>
            ))}
          </section>

          {/* SIDE PANEL */}
          <aside className="relative overflow-hidden rounded-2xl border border-orange-400/20 bg-gradient-to-br from-[#111827] via-[#172033] to-[#082f49] p-5 shadow-xl">
            <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-cyan-400/15 blur-3xl" />

            <div className="relative flex min-h-[260px] flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-orange-400">
                  <Zap className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-widest">
                    Smart Transport
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-black leading-tight">
                  MOVE
                  <br />
                  <span className="text-orange-400">FASTER.</span>
                  <br />
                  GO FARTHER.
                </h2>

                <p className="mt-4 text-[10px] leading-5 text-slate-400">
                  আপনার প্রয়োজন অনুযায়ী বাহন নির্বাচন করুন।
                  <br />
                  ভাড়া, চালক ও যাত্রার তথ্য এক জায়গায় দেখুন।
                </p>
              </div>

              <div className="mt-6 space-y-2">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  <span className="text-[9px] font-bold">
                    GPS Location & Route
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                  <Clock3 className="h-4 w-4 text-emerald-400" />
                  <span className="text-[9px] font-bold">
                    Driver Distance & ETA
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                  <ShoppingBag className="h-4 w-4 text-orange-400" />
                  <span className="text-[9px] font-bold">
                    Fare & Hire System
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* QUICK INFO */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 text-center">
            <MapPin className="mx-auto h-4 w-4 text-cyan-400" />
            <p className="mt-1 text-[8px] font-black text-white sm:text-[9px]">
              GPS Location
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 text-center">
            <Zap className="mx-auto h-4 w-4 text-orange-400" />
            <p className="mt-1 text-[8px] font-black text-white sm:text-[9px]">
              Quick Service
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 text-center">
            <Clock3 className="mx-auto h-4 w-4 text-emerald-400" />
            <p className="mt-1 text-[8px] font-black text-white sm:text-[9px]">
              Time Saving
            </p>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-slate-950/95 px-2 py-1.5 backdrop-blur-xl sm:hidden">
        <div className="grid grid-cols-4">
          <Link
            href="/any-trip"
            className="flex flex-col items-center gap-0.5 py-1 text-cyan-400"
          >
            <Car className="h-4 w-4" />
            <span className="text-[7px] font-black">Home</span>
          </Link>

          <Link
            href="/any-trip/ride-share"
            className="flex flex-col items-center gap-0.5 py-1 text-slate-500"
          >
            <MapPin className="h-4 w-4" />
            <span className="text-[7px] font-black">Trips</span>
          </Link>

          <Link
            href="/any-trip/parcel"
            className="flex flex-col items-center gap-0.5 py-1 text-slate-500"
          >
            <Package className="h-4 w-4" />
            <span className="text-[7px] font-black">Orders</span>
          </Link>

          <Link
            href="/my-account"
            className="flex flex-col items-center gap-0.5 py-1 text-slate-500"
          >
            <UserRound className="h-4 w-4" />
            <span className="text-[7px] font-black">Account</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}
