
"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  ImagePlus,
  Loader2,
  Save,
  UserRound,
} from "lucide-react";
import { supabase } from "@/lib/client";

type Profile = {
  id: string;
  name: string | null;
  phone: string | null;
  location: string | null;
  user_type: string | null;
  worker_category: string | null;
  worker_sub_category: string | null;
  employer_type: string | null;
  avatar_url: string | null;
  cover_url: string | null;
};

type Employer = {
  employer_type?: string | null;
  company_name?: string | null;
  description?: string | null;
};

const districts = [
  "ঢাকা", "চট্টগ্রাম", "খুলনা", "বরিশাল", "রাজশাহী",
  "রংপুর", "সিলেট", "ময়মনসিংহ", "কক্সবাজার", "বাগেরহাট",
  "যশোর", "সাতক্ষীরা", "নড়াইল", "ঝিনাইদহ", "কুষ্টিয়া",
  "ফরিদপুর", "গোপালগঞ্জ", "মাদারীপুর", "শরীয়তপুর",
  "পটুয়াখালী", "ভোলা", "পিরোজপুর", "ঝালকাঠি", "বরগুনা",
  "নোয়াখালী", "লক্ষ্মীপুর", "ফেনী", "কুমিল্লা", "চাঁদপুর",
  "ব্রাহ্মণবাড়িয়া", "রাঙামাটি", "খাগড়াছড়ি", "বান্দরবান",
  "সুনামগঞ্জ", "মৌলভীবাজার", "হবিগঞ্জ", "নেত্রকোনা",
  "জামালপুর", "শেরপুর", "টাঙ্গাইল", "গাজীপুর", "নারায়ণগঞ্জ",
  "নরসিংদী", "কিশোরগঞ্জ", "মানিকগঞ্জ", "মুন্সিগঞ্জ",
  "পাবনা", "সিরাজগঞ্জ", "বগুড়া", "নাটোর", "নওগাঁ",
  "জয়পুরহাট", "চাঁপাইনবাবগঞ্জ", "দিনাজপুর", "ঠাকুরগাঁও",
  "পঞ্চগড়", "নীলফামারী", "লালমনিরহাট", "কুড়িগ্রাম",
  "গাইবান্ধা", "মেহেরপুর", "চুয়াডাঙ্গা", "মাগুরা",
];

const workerCategories = [
  "শ্রমিক",
  "দক্ষ কর্মী",
  "রাজমিস্ত্রি",
  "ইলেকট্রিশিয়ান",
  "প্লাম্বার",
  "ড্রাইভার",
  "ওয়েল্ডার",
  "টেকনিশিয়ান",
  "অন্যান্য",
];

const workerSubCategories = [
  "সাধারণ শ্রমিক",
  "রাজমিস্ত্রি",
  "রং মিস্ত্রি",
  "টাইলস মিস্ত্রি",
  "কাঠমিস্ত্রি",
  "ইলেকট্রিশিয়ান",
  "প্লাম্বার",
  "এসি টেকনিশিয়ান",
  "ড্রাইভার",
  "ওয়েল্ডার",
  "অন্যান্য",
];

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">নির্বাচন করুন</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function EditProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState<Profile | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [userType, setUserType] = useState("customer");
  const [occupation, setOccupation] = useState("");
  const [workerSubCategory, setWorkerSubCategory] = useState("");
  const [employerType, setEmployerType] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [avatarPreview, setAvatarPreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          router.replace("/login");
          return;
        }

        const response = await fetch("/api/profile", {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "প্রোফাইল লোড করা যায়নি।");
        }

        if (!active) return;

        const p = result.profile as Profile | null;
        const employer = (result.employer || {}) as Employer;

        if (p) {
          setProfile(p);
          setName(p.name || "");
          setPhone(p.phone || "");
          setLocation(p.location || "");
          setUserType(p.user_type || "customer");
          setOccupation(p.worker_category || "");
          setWorkerSubCategory(p.worker_sub_category || "");
          setEmployerType(p.employer_type || employer.employer_type || "");
          setCompanyName(employer.company_name || "");
          setDescription(employer.description || "");
          setAvatarPreview(p.avatar_url || "");
          setCoverPreview(p.cover_url || "");
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "প্রোফাইল লোড হয়নি।");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>,
    kind: "profile" | "cover",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("শুধু JPG, PNG অথবা WebP ছবি নির্বাচন করুন।");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("ছবির সাইজ ৫ MB-এর কম হতে হবে।");
      event.target.value = "";
      return;
    }

    setError("");
    setSuccess("");

    const preview = URL.createObjectURL(file);

    if (kind === "profile") {
      setPhotoFile(file);
      setAvatarPreview(preview);
    } else {
      setCoverFile(file);
      setCoverPreview(preview);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("আপনার নাম লিখুন।");
      return;
    }

    if (userType === "worker" && !occupation) {
      setError("আপনার পেশা নির্বাচন করুন।");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        router.replace("/login");
        return;
      }

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("phone", phone.trim());
      formData.append("location", location);
      formData.append("userType", userType);
      formData.append("occupation", occupation);
      formData.append("workerSubCategory", workerSubCategory);
      formData.append("employerType", employerType);
      formData.append("companyName", companyName);
      formData.append("description", description);

      if (photoFile) formData.append("photo", photoFile);
      if (coverFile) formData.append("coverPhoto", coverFile);

      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "প্রোফাইল আপডেট করা যায়নি।");
      }

      if (result.profile) {
        setProfile(result.profile);
        setAvatarPreview(result.profile.avatar_url || "");
        setCoverPreview(result.profile.cover_url || "");
      }

      setPhotoFile(null);
      setCoverFile(null);
      setSuccess("আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে।");

      setTimeout(() => {
        router.push("/profile");
        router.refresh();
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "সেভ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/profile"
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          প্রোফাইলে ফিরে যান
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <h1 className="text-2xl font-black text-slate-900">
              Edit Profile
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              আপনার ব্যক্তিগত তথ্য ও ছবি আপডেট করুন।
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-7 p-5 sm:p-7">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <section>
              <h2 className="mb-4 font-black text-slate-900">Profile Photo</h2>
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound className="h-12 w-12 text-slate-400" />
                  )}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700">
                  <Camera className="h-4 w-4" />
                  ছবি পরিবর্তন করুন
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handlePhotoChange(e, "profile")}
                  />
                </label>
              </div>
            </section>

            <section>
              <h2 className="mb-4 font-black text-slate-900">Cover Photo</h2>
              <div className="relative flex min-h-40 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-slate-800 to-blue-900">
                {coverPreview && (
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <label className="relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-800 shadow hover:bg-slate-100">
                  <ImagePlus className="h-4 w-4" />
                  Cover Photo পরিবর্তন করুন
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handlePhotoChange(e, "cover")}
                  />
                </label>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                JPG, PNG অথবা WebP; সর্বোচ্চ ৫ MB।
              </p>
            </section>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="আপনার নাম" value={name} onChange={setName} placeholder="আপনার পূর্ণ নাম" />
              <Field label="মোবাইল নম্বর" value={phone} onChange={setPhone} placeholder="01XXXXXXXXX" />
              <SelectField label="জেলা / অবস্থান" value={location} onChange={setLocation} options={districts} />
              <SelectField
                label="Account Type"
                value={userType}
                onChange={setUserType}
                options={["customer", "worker", "employer"]}
              />
            </div>

            {userType === "worker" && (
              <section className="space-y-5 rounded-2xl bg-slate-50 p-5">
                <h2 className="font-black text-slate-900">Worker Information</h2>
                <SelectField
                  label="পেশা / ক্যাটাগরি"
                  value={occupation}
                  onChange={setOccupation}
                  options={workerCategories}
                />
                <SelectField
                  label="পেশার উপ-বিভাগ"
                  value={workerSubCategory}
                  onChange={setWorkerSubCategory}
                  options={workerSubCategories}
                />
              </section>
            )}

            {userType === "employer" && (
              <section className="space-y-5 rounded-2xl bg-slate-50 p-5">
                <h2 className="font-black text-slate-900">Employer Information</h2>
                <Field
                  label="প্রতিষ্ঠানের নাম"
                  value={companyName}
                  onChange={setCompanyName}
                  placeholder="প্রতিষ্ঠানের নাম"
                />
                <SelectField
                  label="প্রতিষ্ঠানের ধরন"
                  value={employerType}
                  onChange={setEmployerType}
                  options={["business", "company", "shop", "office", "individual", "other"]}
                />
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">
                    প্রতিষ্ঠানের বিবরণ
                  </span>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    placeholder="প্রতিষ্ঠান সম্পর্কে লিখুন..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </label>
              </section>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                href="/profile"
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                বাতিল
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-black text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
