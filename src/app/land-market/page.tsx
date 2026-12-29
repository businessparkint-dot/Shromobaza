"use client";

import { useMemo, useState } from "react";
import {
  Search, MapPin, Plus, Image as ImageIcon, Video, MessageCircle,
  FileText, ShieldCheck, Building2, Map, ExternalLink, Heart,
  SlidersHorizontal, Home, Landmark, ClipboardCheck, Phone, X,
  ArrowUpRight, BadgeCheck, UploadCloud, Menu
} from "lucide-react";

type Listing = {
  id: number; title: string; type: "বিক্রি" | "ভাড়া"; category: string;
  location: string; area: string; price: string; description: string;
  image: string; verified?: boolean;
};

const initialListings: Listing[] = [
  { id: 1, title: "খুলনায় বসতবাড়ির জমি", type: "বিক্রি", category: "বসতভিটা", location: "সোনাডাঙ্গা, খুলনা", area: "৫ কাঠা", price: "৳ ৩৫ লাখ", description: "রাস্তার পাশে, আবাসিক এলাকার মধ্যে। বিস্তারিত জানতে মালিকের সঙ্গে যোগাযোগ করুন।", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900", verified: false },
  { id: 2, title: "বাণিজ্যিক প্লট", type: "বিক্রি", category: "বাণিজ্যিক", location: "যশোর সদর, যশোর", area: "৩ কাঠা", price: "৳ ২৪ লাখ", description: "মেইন রোডের কাছে বাণিজ্যিক ব্যবহারের উপযোগী জমি।", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900" },
  { id: 3, title: "কৃষি জমি", type: "বিক্রি", category: "কৃষি", location: "শরণখোলা, বাগেরহাট", area: "১ একর", price: "আলোচনা সাপেক্ষে", description: "কৃষিকাজের জন্য উপযোগী জমি। কাগজপত্র সরেজমিনে যাচাই করুন।", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900" },
];

const governmentLinks = [
  { title: "ভূমি মন্ত্রণালয়ের মূল পোর্টাল", detail: "ভূমি-সংক্রান্ত সরকারি সেবার কেন্দ্রীয় প্রবেশদ্বার", url: "https://land.gov.bd/", icon: Landmark },
  { title: "অনলাইন ভূমি উন্নয়ন কর", detail: "খাজনা ও দাখিলা সংক্রান্ত সেবা", url: "https://ldtax.gov.bd/", icon: ClipboardCheck },
  { title: "ই-নামজারি / মিউটেশন", detail: "নামজারি আবেদনের সরকারি সেবা", url: "https://mutation.land.gov.bd/", icon: FileText },
  { title: "ভূমি সেবা সহায়তা", detail: "সরকারি ভূমি সেবা হটলাইন: ১৬১২২", url: "https://land.gov.bd/", icon: Phone },
];

export default function JomirBazarPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("সব");
  const [showPost, setShowPost] = useState(false);
  const [showServices, setShowServices] = useState(false);
  const [saved, setSaved] = useState<number[]>([]);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [postTitle, setPostTitle] = useState("");
  const [postLocation, setPostLocation] = useState("");
  const [postPrice, setPostPrice] = useState("");
  const [postType, setPostType] = useState("বিক্রি");
  const [postDescription, setPostDescription] = useState("");
  const [mediaName, setMediaName] = useState("");

  const listings = useMemo(() => initialListings.filter(item => {
    const matchesQuery = `${item.title} ${item.location} ${item.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "সব" || item.type === filter || item.category === filter;
    return matchesQuery && matchesFilter;
  }), [query, filter]);

  function submitPost() {
    if (!postTitle.trim() || !postLocation.trim()) return;
    alert("পোস্টের ফর্ম প্রস্তুত হয়েছে। লাইভ প্রকাশের জন্য Supabase/API সংযোগ করতে হবে।");
    setShowPost(false);
    setPostTitle(""); setPostLocation(""); setPostPrice(""); setPostDescription(""); setMediaName("");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-3">
          <a href="/" className="font-black tracking-tight text-lg">Shromobazar <span className="text-emerald-400">/ জমির বাজার</span></a>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300"><ShieldCheck size={15} className="text-emerald-400"/> জমি খোঁজা, কেনাবেচা ও ভূমি-সেবা এক জায়গায়</div>
          <a href="/account" className="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20">আমার অ্যাকাউন্ট</a>
        </div>
      </div>

      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:"radial-gradient(circle at 80% 20%, #34d399 0, transparent 32%)"}} />
        <div className="relative mx-auto max-w-7xl px-4 py-10 md:py-14">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1 text-xs font-bold text-emerald-200"><Home size={14}/> LAND & PROPERTY MARKETPLACE</div>
            <h1 className="text-3xl font-black leading-tight md:text-5xl">জমি খুঁজুন, যাচাইয়ের প্রস্তুতি নিন,<br className="hidden md:block"/> নিরাপদে যোগাযোগ করুন।</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">জমি কেনাবেচার পোস্ট, ছবি-ভিডিও, লোকেশন ম্যাপ, ডকুমেন্ট ভল্ট এবং সরকারি ভূমি-সেবার শর্টকাট—একটি সহজ প্ল্যাটফর্মে।</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => setShowPost(true)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-slate-950 hover:bg-emerald-300"><Plus size={17}/> জমির বিজ্ঞাপন দিন</button>
              <button onClick={() => setShowServices(v => !v)} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold hover:bg-white/15"><Landmark size={17}/> সরকারি ভূমি-সেবা</button>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[["জমি কিনুন","Buy land"],["জমি বিক্রি","Sell land"],["জমি ভাড়া","Rent land"],["ডকুমেন্ট সহায়তা","Documents"]].map(([a,b])=><div key={a} className="rounded-2xl border border-white/10 bg-white/[0.07] p-3"><div className="text-sm font-extrabold">{a}</div><div className="mt-1 text-[11px] text-slate-400">{b}</div></div>)}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {showServices && <section className="mb-6 rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm md:p-5">
          <div className="mb-4 flex items-start justify-between gap-3"><div><div className="text-xs font-black uppercase tracking-wider text-emerald-700">Government service shortcuts</div><h2 className="mt-1 text-xl font-black">সরকারি ভূমি-সেবা</h2><p className="mt-1 text-xs text-slate-500">লিংকগুলো সরকারি পোর্টালে নিয়ে যাবে; সেবা ও ফি সংশ্লিষ্ট সরকারি কর্তৃপক্ষ নির্ধারণ করে।</p></div><button onClick={()=>setShowServices(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="বন্ধ করুন"><X size={18}/></button></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{governmentLinks.map(({title,detail,url,icon:Icon})=><a key={title} href={url} target="_blank" rel="noreferrer" className="group rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50"><div className="flex items-center justify-between"><Icon className="text-emerald-700" size={21}/><ExternalLink size={15} className="text-slate-400 group-hover:text-emerald-700"/></div><div className="mt-3 text-sm font-extrabold">{title}</div><div className="mt-1 text-xs leading-5 text-slate-500">{detail}</div></a>)}</div>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">সতর্কতা: Shromobazar সরকারি ভূমি রেকর্ড, মালিকানা বা দলিলের সত্যতা নিজে থেকে সার্টিফাই করে না। কেনার আগে সংশ্লিষ্ট ভূমি অফিস, সাব-রেজিস্ট্রি অফিস ও আইনজীবীর মাধ্যমে যাচাই করুন।</p>
        </section>}

        <section className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="জেলা, উপজেলা, এলাকা বা জমির ধরন লিখুন..." className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"/></div>
                <button onClick={()=>setShowPost(true)} className="h-12 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white hover:bg-slate-800"><Plus size={16} className="mr-1 inline"/> পোস্ট দিন</button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">{["সব","বিক্রি","ভাড়া","বসতভিটা","কৃষি","বাণিজ্যিক"].map(v=><button key={v} onClick={()=>setFilter(v)} className={`rounded-full px-4 py-2 text-xs font-bold ${filter===v?"bg-emerald-600 text-white":"bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{v}</button>)}</div>
            </div>

            <div className="mb-3 mt-6 flex items-center justify-between"><div><h2 className="text-xl font-black">সাম্প্রতিক জমির বিজ্ঞাপন</h2><p className="mt-1 text-xs text-slate-500">এখানে নমুনা কার্ড দেখানো হয়েছে—লাইভ বিজ্ঞাপনের জন্য ডেটাবেস সংযোগ প্রয়োজন।</p></div><span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-500">{listings.length} টি ফলাফল</span></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map(item=><article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="relative h-44 bg-slate-200"><img src={item.image.includes("placeholder")?"https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900":item.image} alt="জমির দৃশ্য" className="h-full w-full object-cover"/><span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-bold text-white">{item.type}</span><button onClick={()=>setSaved(s=>s.includes(item.id)?s.filter(x=>x!==item.id):[...s,item.id])} className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-slate-700"><Heart size={17} fill={saved.includes(item.id)?"#e11d48":"none"} className={saved.includes(item.id)?"text-rose-600":""}/></button></div>
                <div className="p-4"><div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-emerald-700">{item.category} · {item.area}</span>{item.verified&&<span className="text-[10px] font-bold text-blue-700"><BadgeCheck size={13} className="inline"/> যাচাইকৃত</span>}</div><h3 className="mt-2 font-black">{item.title}</h3><div className="mt-2 flex items-center gap-1 text-xs text-slate-500"><MapPin size={14}/>{item.location}</div><div className="mt-3 text-lg font-black text-emerald-700">{item.price}</div><p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p><div className="mt-4 grid grid-cols-2 gap-2"><button onClick={()=>setSelected(item)} className="rounded-xl border border-slate-200 py-2.5 text-xs font-bold hover:bg-slate-50">বিস্তারিত</button><button onClick={()=>alert("চ্যাট চালুর জন্য messaging API সংযোগ করতে হবে।")} className="rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"><MessageCircle size={14} className="mr-1 inline"/> চ্যাট</button></div></div>
              </article>)}
            </div>
            {listings.length===0&&<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">আপনার অনুসন্ধানের সঙ্গে মেলে এমন বিজ্ঞাপন পাওয়া যায়নি।</div>}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 font-black"><Map size={18} className="text-emerald-700"/> জমির ম্যাপ</div><p className="mt-2 text-xs leading-5 text-slate-500">বিজ্ঞাপনের সঙ্গে জমির পিন, মৌজা/দাগের তথ্য ও ম্যাপ লোকেশন যুক্ত করার ব্যবস্থা থাকবে।</p><a href="https://www.google.com/maps" target="_blank" rel="noreferrer" className="mt-3 block rounded-xl bg-slate-100 py-2.5 text-center text-xs font-bold hover:bg-slate-200">ম্যাপ খুলুন <ArrowUpRight size={14} className="ml-1 inline"/></a></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 font-black"><FileText size={18} className="text-emerald-700"/> ডকুমেন্ট ভল্ট</div><p className="mt-2 text-xs leading-5 text-slate-500">খতিয়ান, দলিল, নামজারি, খাজনার রসিদ ও মৌজা ম্যাপ নিরাপদে আপলোড/সংরক্ষণের পরিকল্পনা।</p><button onClick={()=>alert("নিরাপদ ডকুমেন্ট স্টোরেজের জন্য private storage, access control ও consent flow লাগবে।")} className="mt-3 w-full rounded-xl bg-slate-950 py-2.5 text-xs font-bold text-white">ডকুমেন্ট সিস্টেম</button></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2 font-black"><UploadCloud size={18} className="text-emerald-700"/> ছবি ও ভিডিও</div><p className="mt-2 text-xs leading-5 text-slate-500">জমির ছবি, ভিডিও, রাস্তা ও আশপাশের দৃশ্য পোস্টে যুক্ত করা যাবে।</p><button onClick={()=>setShowPost(true)} className="mt-3 w-full rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800">মিডিয়াসহ পোস্ট দিন</button></div>
            <div className="rounded-2xl bg-emerald-950 p-4 text-white"><div className="text-sm font-black">ভূমি সেবা হেল্পলাইন</div><div className="mt-2 text-2xl font-black text-emerald-300">১৬১২২</div><p className="mt-1 text-xs text-emerald-100/70">সরকারি ভূমি সেবা সহায়তার জন্য।</p><a href="https://land.gov.bd/" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white underline">সরকারি পোর্টাল <ExternalLink size={12}/></a></div>
          </aside>
        </section>
      </div>

      {showPost&&<div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"><div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"><div className="flex items-center justify-between"><div><div className="text-xs font-black text-emerald-700">NEW PROPERTY LISTING</div><h2 className="mt-1 text-xl font-black">জমির বিজ্ঞাপন তৈরি করুন</h2></div><button onClick={()=>setShowPost(false)} className="rounded-full bg-slate-100 p-2"><X size={18}/></button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold">বিজ্ঞাপনের শিরোনাম<input value={postTitle} onChange={e=>setPostTitle(e.target.value)} placeholder="যেমন: খুলনায় ৫ কাঠা জমি" className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"/></label><label className="text-xs font-bold">এলাকা / জেলা<input value={postLocation} onChange={e=>setPostLocation(e.target.value)} placeholder="এলাকা, উপজেলা, জেলা" className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"/></label><label className="text-xs font-bold">পোস্টের ধরন<select value={postType} onChange={e=>setPostType(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"><option>বিক্রি</option><option>ভাড়া</option></select></label><label className="text-xs font-bold">দাম<input value={postPrice} onChange={e=>setPostPrice(e.target.value)} placeholder="৳" className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"/></label></div><label className="mt-3 block text-xs font-bold">বিস্তারিত<textarea value={postDescription} onChange={e=>setPostDescription(e.target.value)} rows={3} placeholder="জমির পরিমাণ, রাস্তা, মৌজা, দাগ/খতিয়ান সম্পর্কে লিখুন..." className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label><label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-4"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><ImageIcon size={20}/></div><div className="min-w-0 flex-1"><div className="text-xs font-bold">ছবি / ভিডিও যুক্ত করুন</div><div className="mt-1 truncate text-[11px] text-slate-500">{mediaName||"JPG, PNG, MP4 — আপলোড ফিচার backend সংযোগের পর চালু হবে"}</div></div><input type="file" accept="image/*,video/*" multiple className="hidden" onChange={e=>setMediaName(Array.from(e.target.files||[]).map(f=>f.name).join(", "))}/><UploadCloud size={18}/></label><p className="mt-3 text-[11px] leading-5 text-amber-700">মালিকানা বা দলিল যাচাই না করে “যাচাইকৃত” ব্যাজ দেওয়া হবে না।</p><button onClick={submitPost} className="mt-5 w-full rounded-xl bg-emerald-600 py-3 font-black text-white hover:bg-emerald-700">পোস্টের খসড়া তৈরি করুন</button></div></div>}

      {selected&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"><div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white"><img src={selected.image.includes("placeholder")?"https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900":selected.image} className="h-52 w-full object-cover" alt="জমির ছবি"/><div className="p-5"><button onClick={()=>setSelected(null)} className="float-right rounded-full bg-slate-100 p-2"><X size={17}/></button><div className="text-xs font-bold text-emerald-700">{selected.type} · {selected.category}</div><h2 className="mt-2 text-xl font-black">{selected.title}</h2><p className="mt-2 text-sm text-slate-500">{selected.location} · {selected.area}</p><div className="mt-3 text-xl font-black text-emerald-700">{selected.price}</div><p className="mt-3 text-sm leading-6 text-slate-600">{selected.description}</p><div className="mt-4 flex gap-2"><button onClick={()=>alert("চ্যাটের জন্য messaging API প্রয়োজন।")} className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white"><MessageCircle size={15} className="mr-1 inline"/> যোগাযোগ</button><a href="https://www.google.com/maps" target="_blank" rel="noreferrer" className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold">ম্যাপ</a></div></div></div></div>}

      <footer className="mt-10 border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between"><span>© Shromobazar · জমির বাজার</span><span>এটি একটি marketplace ও service-navigation platform; সরকারি কর্তৃপক্ষ নয়।</span></div></footer>
    </main>
  );
}
