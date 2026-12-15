
"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import {
  Camera,
  Image as ImageIcon,
  ImagePlus,
  Video,
  Users,
  BriefcaseBusiness,
  GraduationCap,
  HeartPulse,
  Trophy,
  ShoppingBag,
  Wallet,
  History,
  Award,
  Settings,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Pencil,
  Plus,
  Grid3X3,
  UserRound,
  Loader2,
  ChevronRight,
  Building2,
  Newspaper,
  Lock,
  BadgeCheck,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Send,
  RefreshCw,
  X,
  Globe,
  UserCheck,
} from "lucide-react";

import { supabase } from "@/lib/client";

type Profile = {
  id: string;
  name: string;
  phone: string | null;
  location: string | null;
  user_type: "worker" | "employer" | "customer";
  worker_category: string | null;
  worker_sub_category: string | null;
  employer_type: string | null;
  avatar_url: string | null;
  cover_url: string | null;
};

type Employer = {
  id: string;
  profile_id: string;
  employer_type: string | null;
  company_name: string | null;
  description: string | null;
};

type GalleryPhoto = {
  id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
};

type PostMedia = {
  url?: string;
  src?: string;
  type?: string;
  name?: string;
};

type PostComment = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile?: {
    name: string;
    avatar_url: string | null;
  } | null;
};

type ProfilePost = {
  id: string;
  user_id: string;
  content: string | null;
  visibility: string | null;
  location: string | null;
  media: PostMedia[];
  created_at: string;
  likes_count: number;
  comments_count: number;
  liked: boolean;
  saved: boolean;
  comments: PostComment[];
};

const menuItems = [
  { label: "My Health", icon: HeartPulse, href: "/health" },
  { label: "My Sports", icon: Trophy, href: "/sports" },
  { label: "My Shops", icon: ShoppingBag, href: "/my-shops" },
  { label: "My Works", icon: BriefcaseBusiness, href: "/my-works" },
  { label: "My Educations", icon: GraduationCap, href: "/my-education" },
  { label: "My Jobs", icon: Building2, href: "/jobs" },
  { label: "My Wallet", icon: Wallet, href: "/wallet" },
  { label: "My History", icon: History, href: "/history" },
  {
    label: "My Shromo Certificate",
    icon: Award,
    href: "/my-shromo-certificate",
  },
];

const tabs = [
  { label: "Posts", icon: Newspaper },
  { label: "About", icon: UserRound },
  { label: "Photos", icon: ImageIcon },
  { label: "Albums", icon: Grid3X3 },
  { label: "Videos", icon: Video },
  { label: "Connections", icon: Users },
];

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (error && typeof error === "object") {
    const item = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    return [
      item.message || "Unknown error",
      item.code ? `Code: ${item.code}` : "",
      item.details || "",
      item.hint ? `Hint: ${item.hint}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
  }

  return String(error || "Unknown error");
}

function safeMedia(value: unknown): PostMedia[] {
  try {
    let parsed = value;

    if (typeof parsed === "string") {
      parsed = JSON.parse(parsed);
    }

    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is PostMedia =>
          !!item &&
          typeof item === "object" &&
          (typeof item.url === "string" ||
            typeof item.src === "string")
      );
    }

    if (
      parsed &&
      typeof parsed === "object" &&
      ("url" in parsed || "src" in parsed)
    ) {
      return [parsed as PostMedia];
    }

    return [];
  } catch {
    return [];
  }
}

function isVideo(media: PostMedia) {
  const type = (media.type || "").toLowerCase();
  const url = (media.url || media.src || "").toLowerCase();

  return (
    type.includes("video") ||
    /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)
  );
}

function formatPostDate(date: string) {
  try {
    return new Date(date).toLocaleString("bn-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return date;
  }
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [employer, setEmployer] = useState<Employer | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Posts");

  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [galleryMessage, setGalleryMessage] = useState("");

  const [currentUserId, setCurrentUserId] = useState("");
  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState("");
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [sendingComment, setSendingComment] = useState<Record<string, boolean>>({});
  const [postAction, setPostAction] = useState<Record<string, boolean>>({});

  // CREATE POST MODAL
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [createPostText, setCreatePostText] = useState("");
  const [createPostVisibility, setCreatePostVisibility] = useState("public");
  const [createPostLocation, setCreatePostLocation] = useState("");
  const [createPostFiles, setCreatePostFiles] = useState<File[]>([]);
  const [creatingPost, setCreatingPost] = useState(false);
  const [createPostError, setCreatePostError] = useState("");

  useEffect(() => {
    void loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadProfile() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token) {
        setError("আপনার Login Session পাওয়া যায়নি।");
        return;
      }

      setCurrentUserId(session.user.id);
      setEmail(session.user.email || "");

      const response = await fetch("/api/profile", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Profile load failed.");
      }

      setProfile(data.profile || null);
      setEmployer(data.employer || null);
      setPhotos(Array.isArray(data.photos) ? data.photos : []);

      await loadMyPosts(session.user.id);
    } catch (err) {
      console.error("Profile load error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function loadMyPosts(userId: string) {
    setPostsLoading(true);
    setPostsError("");

    try {
      const { data: postData, error: postError } = await supabase
        .from("status_feed")
        .select(
          "id,user_id,content,visibility,location,media,created_at,likes_count,comments_count"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (postError) throw postError;

      const rawPosts = postData || [];
      const postIds = rawPosts.map((post) => post.id);

      if (!postIds.length) {
        setPosts([]);
        setPostsError("");
        return;
      }

      const [
        { data: likeRows, error: likeError },
        { data: saveRows, error: saveError },
        { data: commentRows, error: commentError },
      ] = await Promise.all([
        supabase
          .from("status_likes")
          .select("post_id,user_id")
          .eq("user_id", userId)
          .in("post_id", postIds),

        supabase
          .from("status_saves")
          .select("post_id,user_id")
          .eq("user_id", userId)
          .in("post_id", postIds),

        supabase
          .from("status_comments")
          .select("id,post_id,user_id,content,created_at")
          .in("post_id", postIds)
          .order("created_at", { ascending: true }),
      ]);

      const optionalErrors: string[] = [];

      if (likeError) {
        console.error("Status likes load error:", likeError);
        optionalErrors.push(`Likes: ${getErrorMessage(likeError)}`);
      }

      if (saveError) {
        console.error("Status saves load error:", saveError);
        optionalErrors.push(`Saves: ${getErrorMessage(saveError)}`);
      }

      if (commentError) {
        console.error("Status comments load error:", commentError);
        optionalErrors.push(`Comments: ${getErrorMessage(commentError)}`);
      }

      const validComments = commentError ? [] : commentRows || [];

      const commentUserIds = Array.from(
        new Set(validComments.map((item) => item.user_id))
      );

      let commentProfiles: Record<
        string,
        { name: string; avatar_url: string | null }
      > = {};

      if (commentUserIds.length) {
        const { data: profileRows, error: profileError } = await supabase
          .from("profiles")
          .select("id,name,avatar_url")
          .in("id", commentUserIds);

        if (profileError) {
          console.error("Comment profiles load error:", profileError);
          optionalErrors.push(
            `Comment profiles: ${getErrorMessage(profileError)}`
          );
        } else {
          commentProfiles = Object.fromEntries(
            (profileRows || []).map((item) => [
              item.id,
              {
                name: item.name || "Shromobazar Member",
                avatar_url: item.avatar_url,
              },
            ])
          );
        }
      }

      const commentsByPost: Record<string, PostComment[]> = {};

      for (const item of validComments) {
        if (!commentsByPost[item.post_id]) {
          commentsByPost[item.post_id] = [];
        }

        commentsByPost[item.post_id].push({
          id: item.id,
          post_id: item.post_id,
          user_id: item.user_id,
          content: item.content,
          created_at: item.created_at,
          profile: commentProfiles[item.user_id] || null,
        });
      }

      const likedIds = new Set(
        (likeRows || []).map((item) => item.post_id)
      );

      const savedIds = new Set(
        (saveRows || []).map((item) => item.post_id)
      );

      setPosts(
        rawPosts.map((post) => ({
          id: post.id,
          user_id: post.user_id,
          content: post.content,
          visibility: post.visibility,
          location: post.location,
          media: safeMedia(post.media),
          created_at: post.created_at,
          likes_count: Number(post.likes_count || 0),
          comments_count: commentError
            ? Number(post.comments_count || 0)
            : (commentsByPost[post.id] || []).length,
          liked: likedIds.has(post.id),
          saved: savedIds.has(post.id),
          comments: commentsByPost[post.id] || [],
        }))
      );

      setPostsError(
        optionalErrors.length
          ? `পোস্ট দেখা যাচ্ছে, তবে কিছু তথ্য লোড হয়নি: ${optionalErrors.join(" || ")}`
          : ""
      );
    } catch (err) {
      console.error("PROFILE POSTS LOAD ERROR:", err);
      setPostsError(`পোস্ট লোড করা যায়নি: ${getErrorMessage(err)}`);
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  }

  function openCreatePost() {
    setCreatePostError("");
    setCreatePostOpen(true);
  }

  function closeCreatePost() {
    if (creatingPost) return;

    setCreatePostOpen(false);
    setCreatePostText("");
    setCreatePostLocation("");
    setCreatePostFiles([]);
    setCreatePostVisibility("public");
    setCreatePostError("");
  }

  function handleCreatePostFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = "";

    if (!selected.length) return;

    const combined = [...createPostFiles, ...selected];

    if (combined.length > 4) {
      setCreatePostError("একটি পোস্টে সর্বোচ্চ ৪টি ছবি অথবা ভিডিও দিতে পারবেন।");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    for (const file of selected) {
      if (!allowedTypes.includes(file.type)) {
        setCreatePostError(
          "শুধু JPG, PNG, WebP ছবি অথবা MP4, WebM, MOV ভিডিও নির্বাচন করুন।"
        );
        return;
      }

      const isVideoFile = file.type.startsWith("video/");
      const maxSize = isVideoFile ? 50 * 1024 * 1024 : 10 * 1024 * 1024;

      if (file.size > maxSize) {
        setCreatePostError(
          isVideoFile
            ? "প্রতিটি ভিডিও সর্বোচ্চ ৫০ MB হতে পারবে।"
            : "প্রতিটি ছবি সর্বোচ্চ ১০ MB হতে পারবে।"
        );
        return;
      }
    }

    setCreatePostError("");
    setCreatePostFiles(combined);
  }

  async function handleCreatePost() {
    const content = createPostText.trim();

    if (!content && createPostFiles.length === 0) {
      setCreatePostError("লেখা অথবা ছবি/ভিডিও যোগ করুন।");
      return;
    }

    if (content.length > 2000) {
      setCreatePostError("পোস্ট সর্বোচ্চ ২০০০ অক্ষরের হতে পারবে।");
      return;
    }

    if (createPostFiles.length > 4) {
      setCreatePostError("সর্বোচ্চ ৪টি Media নির্বাচন করুন।");
      return;
    }

    setCreatingPost(true);
    setCreatePostError("");

    const uploadedPaths: string[] = [];

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.user?.id) {
        throw new Error("আপনার Login Session পাওয়া যায়নি। আবার Login করুন।");
      }

      const media: PostMedia[] = [];

      for (let index = 0; index < createPostFiles.length; index++) {
        const file = createPostFiles[index];

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const filePath = `${session.user.id}/${crypto.randomUUID()}-${index}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("status-feed")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw uploadError;

        uploadedPaths.push(filePath);

        const { data: publicUrlData } = supabase.storage
          .from("status-feed")
          .getPublicUrl(filePath);

        if (!publicUrlData?.publicUrl) {
          throw new Error("Media URL তৈরি করা যায়নি।");
        }

        media.push({
          url: publicUrlData.publicUrl,
          type: file.type.startsWith("video/") ? "video" : "image",
          name: file.name,
        });
      }

      const { error: insertError } = await supabase
        .from("status_feed")
        .insert({
          user_id: session.user.id,
          content: content || null,
          visibility: createPostVisibility,
          location: createPostLocation.trim() || null,
          media,
        });

      if (insertError) throw insertError;

      setCreatePostOpen(false);
      setCreatePostText("");
      setCreatePostLocation("");
      setCreatePostFiles([]);
      setCreatePostVisibility("public");
      setCreatePostError("");
      setActiveTab("Posts");

      await loadMyPosts(session.user.id);

      window.alert("আপনার পোস্ট সফলভাবে প্রকাশ হয়েছে।");
    } catch (err) {
      console.error("Create post error:", err);

      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("status-feed")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Uploaded media cleanup error:", cleanupError);
        }
      }

      setCreatePostError(
        `পোস্ট প্রকাশ করা যায়নি: ${getErrorMessage(err)}`
      );
    } finally {
      setCreatingPost(false);
    }
  }

  async function toggleLike(post: ProfilePost) {
    if (!currentUserId || postAction[post.id]) return;

    setPostAction((old) => ({ ...old, [post.id]: true }));

    const alreadyLiked = post.liked;

    try {
      if (alreadyLiked) {
        const { error: deleteError } = await supabase
          .from("status_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUserId);

        if (deleteError) throw deleteError;
      } else {
        const { error: insertError } = await supabase
          .from("status_likes")
          .insert({
            post_id: post.id,
            user_id: currentUserId,
          });

        if (insertError) throw insertError;
      }

      setPosts((old) =>
        old.map((item) =>
          item.id === post.id
            ? {
                ...item,
                liked: !alreadyLiked,
                likes_count: Math.max(
                  0,
                  item.likes_count + (alreadyLiked ? -1 : 1)
                ),
              }
            : item
        )
      );
    } catch (err) {
      console.error("Like error:", err);
      setPostsError(`Like করা যায়নি: ${getErrorMessage(err)}`);
    } finally {
      setPostAction((old) => ({ ...old, [post.id]: false }));
    }
  }

  async function toggleSave(post: ProfilePost) {
    if (!currentUserId || postAction[post.id]) return;

    setPostAction((old) => ({ ...old, [post.id]: true }));

    try {
      if (post.saved) {
        const { error: deleteError } = await supabase
          .from("status_saves")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUserId);

        if (deleteError) throw deleteError;
      } else {
        const { error: insertError } = await supabase
          .from("status_saves")
          .insert({
            post_id: post.id,
            user_id: currentUserId,
          });

        if (insertError) throw insertError;
      }

      setPosts((old) =>
        old.map((item) =>
          item.id === post.id
            ? { ...item, saved: !item.saved }
            : item
        )
      );
    } catch (err) {
      console.error("Save error:", err);
      setPostsError(`Post Save করা যায়নি: ${getErrorMessage(err)}`);
    } finally {
      setPostAction((old) => ({ ...old, [post.id]: false }));
    }
  }

  async function submitComment(post: ProfilePost) {
    const content = (commentText[post.id] || "").trim();

    if (!content || !currentUserId || sendingComment[post.id]) return;

    setSendingComment((old) => ({ ...old, [post.id]: true }));

    try {
      const { data, error: insertError } = await supabase
        .from("status_comments")
        .insert({
          post_id: post.id,
          user_id: currentUserId,
          content,
        })
        .select("id,post_id,user_id,content,created_at")
        .single();

      if (insertError) throw insertError;

      const newComment: PostComment = {
        ...data,
        profile: {
          name: profile?.name || "Shromobazar Member",
          avatar_url: profile?.avatar_url || null,
        },
      };

      setPosts((old) =>
        old.map((item) =>
          item.id === post.id
            ? {
                ...item,
                comments: [...item.comments, newComment],
                comments_count: item.comments_count + 1,
              }
            : item
        )
      );

      setCommentText((old) => ({ ...old, [post.id]: "" }));
    } catch (err) {
      console.error("Comment error:", err);
      setPostsError(`Comment করা যায়নি: ${getErrorMessage(err)}`);
    } finally {
      setSendingComment((old) => ({ ...old, [post.id]: false }));
    }
  }

  async function sharePost(post: ProfilePost) {
    const url = `${window.location.origin}/status-feed?post=${post.id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Shromobazar Post",
          text: post.content || "Shromobazar-এর একটি পোস্ট দেখুন",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        window.alert("Post link Copy হয়েছে।");
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(url);
          window.alert("Post link Copy হয়েছে।");
        } catch {
          setPostsError("Share link Copy করা যায়নি।");
        }
      }
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);

    if (!files.length) return;

    if (files.length > 10) {
      setGalleryMessage("একবারে সর্বোচ্চ ১০টি ছবি নির্বাচন করুন।");
      input.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      setGalleryMessage(
        "শুধু JPG, PNG অথবা WebP ছবি নির্বাচন করুন। প্রতিটি ছবি ৫ MB-এর কম হতে হবে।"
      );
      input.value = "";
      return;
    }

    setUploadingPhotos(true);
    setGalleryMessage("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token) {
        throw new Error("অনুগ্রহ করে আবার Login করুন।");
      }

      const formData = new FormData();

      formData.append("name", profile?.name || "User");
      formData.append("phone", profile?.phone || "");
      formData.append("location", profile?.location || "");
      formData.append("userType", profile?.user_type || "customer");
      formData.append("occupation", profile?.worker_category || "");
      formData.append(
        "workerSubCategory",
        profile?.worker_sub_category || ""
      );
      formData.append("employerType", profile?.employer_type || "");

      if (employer?.company_name) {
        formData.append("companyName", employer.company_name);
      }

      if (employer?.description) {
        formData.append("description", employer.description);
      }

      files.forEach((file) => {
        formData.append("galleryPhotos", file);
      });

      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "ছবি আপলোড করা যায়নি।");
      }

      const refreshResponse = await fetch("/api/profile", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      const refreshData = await refreshResponse.json();

      if (!refreshResponse.ok) {
        throw new Error(
          refreshData.error || "Gallery পুনরায় লোড করা যায়নি।"
        );
      }

      setPhotos(
        Array.isArray(refreshData.photos) ? refreshData.photos : []
      );
      setProfile(refreshData.profile || profile);
      setGalleryMessage("ছবিগুলো সফলভাবে আপলোড হয়েছে।");
    } catch (err) {
      console.error("Gallery upload error:", err);
      setGalleryMessage(
        `ছবি আপলোড করা যায়নি: ${getErrorMessage(err)}`
      );
    } finally {
      setUploadingPhotos(false);
      input.value = "";
    }
  }

  const displayName = profile?.name || "শ্রমবাজার ব্যবহারকারী";

  const occupation =
    profile?.worker_sub_category ||
    profile?.worker_category ||
    employer?.company_name ||
    (profile?.user_type === "employer"
      ? "Business / Employer"
      : "Shromobazar Member");

  const postPhotos = posts.flatMap((post) =>
    post.media
      .filter((media) => !isVideo(media))
      .map((media, index) => ({
        id: `${post.id}-photo-${index}`,
        url: media.url || media.src || "",
        created_at: post.created_at,
        source: "post" as const,
      }))
      .filter((item) => !!item.url)
  );

  const postVideos = posts.flatMap((post) =>
    post.media
      .filter((media) => isVideo(media))
      .map((media, index) => ({
        id: `${post.id}-video-${index}`,
        url: media.url || media.src || "",
        name: media.name || post.content || "Shromobazar Video",
        created_at: post.created_at,
      }))
      .filter((item) => !!item.url)
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">
            Profile loading...
          </p>
        </div>
      </main>
    );
  }

  if (!profile && error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-sm">
          <UserRound className="mx-auto h-10 w-10 text-slate-400" />
          <h1 className="mt-4 text-xl font-bold text-slate-800">
            Profile পাওয়া যায়নি
          </h1>
          <p className="mt-2 break-words text-sm text-red-500">{error}</p>
          <button
            onClick={() => void loadProfile()}
            className="mt-5 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f0f2f5] text-slate-900">
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-xl font-black italic text-white shadow-[3px_3px_0_#f97316]">
              S
            </div>
            <span className="text-lg font-black tracking-tight">
              Shromobazar
            </span>
          </Link>

          <div className="hidden max-w-md flex-1 px-8 md:block">
            <div className="rounded-full bg-slate-100 px-5 py-3 text-sm text-slate-500">
              Search Shromobazar...
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
            >
              Dashboard
            </Link>

            <Link
              href="/profile/edit"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-700"
              title="Edit Profile"
            >
              <Pencil className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {error && (
        <div className="mx-auto mt-4 max-w-7xl px-4">
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1200px] px-3 py-6 sm:px-5">
        {/* PROFILE COVER */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div
            className="relative h-52 overflow-hidden bg-gradient-to-r from-[#07152d] via-blue-900 to-blue-600 bg-cover bg-center sm:h-72"
            style={
              profile?.cover_url
                ? { backgroundImage: `url("${profile.cover_url}")` }
                : undefined
            }
          >
            {!profile?.cover_url && (
              <div className="absolute inset-0 opacity-20">
                <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white" />
                <div className="absolute -bottom-40 left-1/3 h-72 w-72 rounded-full border-[25px] border-orange-400" />
              </div>
            )}

            <div className="absolute bottom-4 right-4">
              <Link
                href="/profile/edit"
                className="flex items-center gap-2 rounded-xl bg-white/90 px-4 py-2.5 text-xs font-bold text-slate-800 shadow hover:bg-white"
              >
                <Camera className="h-4 w-4" />
                Edit Cover
              </Link>
            </div>

            <div className="absolute left-5 top-5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white backdrop-blur">
              SHROMOBAZAR PROFILE
            </div>
          </div>

          <div className="relative px-5 pb-5 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="-mt-16 flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-[5px] border-white bg-slate-200 shadow-lg">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-14 w-14 text-slate-400" />
                )}
              </div>

              <div className="min-w-0 flex-1 pb-1">
                <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
                  {displayName}
                </h1>

                <p className="mt-1 text-sm font-medium text-slate-500">
                  {occupation}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  {profile?.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {profile.location}
                    </span>
                  )}

                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                    Shromobazar Member
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pb-1">
                <Link
                  href="/profile/edit"
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Profile
                </Link>

                <Link
                  href="/"
                  className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
                >
                  <Plus className="h-4 w-4" />
                  Home
                </Link>
              </div>
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto border-t border-slate-200 px-3 sm:px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`flex shrink-0 items-center gap-2 border-b-[3px] px-4 py-4 text-sm font-bold transition ${
                    activeTab === tab.label
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* DASHBOARD GRID */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
          {/* LEFT SIDEBAR */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-black">
                Profile Overview
              </h2>

              <div className="space-y-4">
                <InfoRow
                  icon={<UserRound />}
                  label="Account"
                  value={
                    profile?.user_type === "worker"
                      ? "কর্মী"
                      : profile?.user_type === "employer"
                        ? "Employer"
                        : "সাধারণ ব্যবহারকারী"
                  }
                />

                {profile?.phone && (
                  <InfoRow
                    icon={<Phone />}
                    label="Phone"
                    value={profile.phone}
                  />
                )}

                {email && (
                  <InfoRow
                    icon={<Mail />}
                    label="Email"
                    value={email}
                  />
                )}

                {profile?.location && (
                  <InfoRow
                    icon={<MapPin />}
                    label="District"
                    value={profile.location}
                  />
                )}
              </div>

              <Link
                href="/profile/edit"
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-slate-100 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                Edit Details
              </Link>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-base font-black">
                My Shromobazar
              </h2>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                        item.label === "My Wallet"
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : item.label === "My History"
                            ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : item.label === "My Shromo Certificate"
                              ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
                              : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight className="h-4 w-4 opacity-60" />
                    </Link>
                  );
                })}
              </nav>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-base font-black">
                Account & Security
              </h2>

              <Link
                href="/settings"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Settings className="h-5 w-5" />
                Settings
              </Link>

              <Link
                href="/settings"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Lock className="h-5 w-5" />
                Privacy & Security
              </Link>
            </section>
          </aside>

          {/* MAIN CONTENT */}
          <div className="min-w-0 space-y-5">
            {/* POSTS */}
            {activeTab === "Posts" && (
              <>
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound className="h-6 w-6 text-slate-400" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={openCreatePost}
                      className="flex-1 rounded-full bg-slate-100 px-5 py-3 text-left text-sm text-slate-500 hover:bg-slate-200"
                    >
                      কী ভাবছেন, {displayName}?
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-3 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={openCreatePost}
                      className="flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      <Video className="h-5 w-5 text-red-500" />
                      Live / Video
                    </button>

                    <button
                      type="button"
                      onClick={openCreatePost}
                      className="flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      <ImageIcon className="h-5 w-5 text-green-600" />
                      Photo
                    </button>

                    <button
                      type="button"
                      onClick={openCreatePost}
                      className="flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      <Plus className="h-5 w-5 text-blue-600" />
                      Create
                    </button>
                  </div>
                </section>

                {postsError && (
                  <div className="break-words rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    {postsError}
                    <button
                      onClick={() =>
                        currentUserId && void loadMyPosts(currentUserId)
                      }
                      className="ml-2 font-bold underline"
                    >
                      আবার চেষ্টা করুন
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">Your Timeline</h2>
                  <button
                    type="button"
                    onClick={() =>
                      currentUserId && void loadMyPosts(currentUserId)
                    }
                    disabled={postsLoading}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-100"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${postsLoading ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </button>
                </div>

                {postsLoading && posts.length === 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                    <p className="mt-3 text-sm text-slate-500">
                      আপনার পোস্ট লোড হচ্ছে...
                    </p>
                  </div>
                )}

                {!postsLoading && posts.length === 0 && !postsError && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <Newspaper className="h-8 w-8" />
                    </div>

                    <h2 className="mt-4 text-lg font-black">
                      Your Timeline
                    </h2>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                      আপনার সব পোস্ট, ছবি, ভিডিও এবং আপডেট এখানে ধারাবাহিকভাবে দেখা যাবে।
                    </p>

                    <button
                      type="button"
                      onClick={openCreatePost}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                      Create Your First Post
                    </button>
                  </section>
                )}

                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-3 p-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                        {profile?.avatar_url ? (
                          <img
                            src={profile.avatar_url}
                            alt={displayName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound className="h-6 w-6 text-slate-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-black text-slate-900">
                          {displayName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatPostDate(post.created_at)}
                          {post.location ? ` · ${post.location}` : ""}
                        </p>
                      </div>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-500">
                        {post.visibility || "public"}
                      </span>
                    </div>

                    {post.content && (
                      <div className="whitespace-pre-wrap break-words px-4 pb-4 text-sm leading-7 text-slate-800">
                        {post.content}
                      </div>
                    )}

                    {post.media.length > 0 && (
                      <div
                        className={`grid gap-1 ${
                          post.media.length > 1 ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        {post.media.map((media, index) => {
                          const mediaUrl = media.url || media.src || "";

                          if (!mediaUrl) return null;

                          return (
                            <div
                              key={`${post.id}-${index}`}
                              className="relative flex max-h-[560px] min-h-40 items-center justify-center overflow-hidden bg-slate-100"
                            >
                              {isVideo(media) ? (
                                <video
                                  src={mediaUrl}
                                  controls
                                  playsInline
                                  preload="metadata"
                                  className="max-h-[560px] w-full object-contain"
                                />
                              ) : (
                                <img
                                  src={mediaUrl}
                                  alt="Post media"
                                  loading="lazy"
                                  className="max-h-[560px] w-full object-contain"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Heart className="h-4 w-4 text-rose-500" />
                        {post.likes_count} Likes
                      </span>
                      <span>{post.comments_count} Comments</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 border-b border-slate-100 px-2 py-2">
                      <button
                        type="button"
                        onClick={() => void toggleLike(post)}
                        disabled={!!postAction[post.id]}
                        className={`flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold transition hover:bg-slate-50 ${
                          post.liked ? "text-rose-600" : "text-slate-600"
                        }`}
                      >
                        <Heart
                          className={`h-5 w-5 ${
                            post.liked ? "fill-rose-600" : ""
                          }`}
                        />
                        Like
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          document
                            .getElementById(`comment-${post.id}`)
                            ?.focus()
                        }
                        className="flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                      >
                        <MessageCircle className="h-5 w-5" />
                        Comment
                      </button>

                      <button
                        type="button"
                        onClick={() => void sharePost(post)}
                        className="flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                      >
                        <Share2 className="h-5 w-5" />
                        Share
                      </button>
                    </div>

                    <div className="px-4 py-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">
                          Comments
                        </span>

                        <button
                          type="button"
                          onClick={() => void toggleSave(post)}
                          disabled={!!postAction[post.id]}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold ${
                            post.saved
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              post.saved ? "fill-amber-600" : ""
                            }`}
                          />
                          {post.saved ? "Saved" : "Save Post"}
                        </button>
                      </div>

                      {post.comments.length > 0 && (
                        <div className="mt-3 space-y-3">
                          {post.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="flex items-start gap-2"
                            >
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                                {comment.profile?.avatar_url ? (
                                  <img
                                    src={comment.profile.avatar_url}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <UserRound className="h-4 w-4 text-slate-400" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1 rounded-xl bg-slate-100 px-3 py-2">
                                <p className="text-xs font-black text-slate-800">
                                  {comment.profile?.name || "Shromobazar Member"}
                                </p>
                                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">
                                  {comment.content}
                                </p>
                                <p className="mt-1 text-[10px] text-slate-400">
                                  {formatPostDate(comment.created_at)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        className="mt-3 flex items-center gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void submitComment(post);
                        }}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                          {profile?.avatar_url ? (
                            <img
                              src={profile.avatar_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound className="h-5 w-5 text-slate-400" />
                          )}
                        </div>

                        <input
                          id={`comment-${post.id}`}
                          value={commentText[post.id] || ""}
                          onChange={(event) =>
                            setCommentText((old) => ({
                              ...old,
                              [post.id]: event.target.value,
                            }))
                          }
                          placeholder="একটি Comment লিখুন..."
                          maxLength={2000}
                          className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white"
                        />

                        <button
                          type="submit"
                          disabled={
                            !commentText[post.id]?.trim() ||
                            !!sendingComment[post.id]
                          }
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                          title="Send Comment"
                        >
                          {sendingComment[post.id] ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                        </button>
                      </form>
                    </div>
                  </article>
                ))}
              </>
            )}

            {/* ABOUT */}
            {activeTab === "About" && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black">About</h2>
                <p className="mt-1 text-sm text-slate-500">
                  আপনার ব্যক্তিগত ও পেশাগত পরিচিতি।
                </p>

                <div className="mt-6 space-y-4">
                  <InfoRow icon={<UserRound />} label="Name" value={displayName} />
                  <InfoRow icon={<BriefcaseBusiness />} label="Profession" value={occupation} />
                  <InfoRow icon={<MapPin />} label="Location" value={profile?.location || "Not added"} />
                  <InfoRow icon={<Phone />} label="Phone" value={profile?.phone || "Not added"} />
                  <InfoRow icon={<Mail />} label="Email" value={email || "Not added"} />
                </div>

                <Link
                  href="/profile/edit"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Information
                </Link>
              </section>
            )}

            {/* PHOTOS */}
            {activeTab === "Photos" && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">My Photos</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Gallery এবং আপনার Status Post-এর ছবিগুলো এখানে থাকবে।
                    </p>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
                    {uploadingPhotos ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4" />
                    )}
                    {uploadingPhotos ? "Uploading..." : "Upload Photos"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploadingPhotos}
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {galleryMessage && (
                  <div className="mt-4 break-words rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    {galleryMessage}
                  </div>
                )}

                {photos.length > 0 || postPhotos.length > 0 ? (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.map((photo) => (
                      <div
                        key={`gallery-${photo.id}`}
                        className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"
                      >
                        <img
                          src={photo.photo_url}
                          alt={photo.caption || "Profile gallery photo"}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[10px] font-bold text-white">
                          Gallery
                        </span>
                      </div>
                    ))}

                    {postPhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"
                      >
                        <img
                          src={photo.url}
                          alt="Status post photo"
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[10px] font-bold text-white">
                          Status Post
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                    <h3 className="mt-4 font-bold text-slate-800">
                      No Photos Yet
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      আপনার প্রথম ছবি Upload করুন অথবা Status Feed-এ ছবি পোস্ট করুন।
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* ALBUMS */}
            {activeTab === "Albums" && (
              <EmptySection
                icon={<Grid3X3 />}
                title="My Albums"
                description="আপনার Photo Album তৈরি ও পরিচালনা করার জায়গা।"
              />
            )}

            {/* VIDEOS */}
            {activeTab === "Videos" && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5">
                  <h2 className="text-xl font-black">My Videos</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Status Feed-এ প্রকাশিত আপনার ভিডিওগুলো এখানে থাকবে।
                  </p>
                </div>

                {postVideos.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {postVideos.map((item) => (
                      <article
                        key={item.id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <video
                          src={item.url}
                          controls
                          playsInline
                          preload="metadata"
                          className="aspect-video w-full bg-black object-contain"
                        />
                        <div className="p-3">
                          <p className="line-clamp-2 text-sm font-bold text-slate-800">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatPostDate(item.created_at)}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <Video className="h-8 w-8" />
                    </div>
                    <h3 className="mt-4 font-bold text-slate-800">
                      No Videos Yet
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Status Feed-এ ভিডিও পোস্ট করলে এখানে দেখা যাবে।
                    </p>
                    <button
                      type="button"
                      onClick={openCreatePost}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                      Create Video Post
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* CONNECTIONS */}
            {activeTab === "Connections" && (
              <EmptySection
                icon={<Users />}
                title="My Connections"
                description="আপনার সংযুক্ত মানুষ ও পেশাজীবীদের তালিকা।"
              />
            )}

            {/* MY SHROMO CERTIFICATE */}
            <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
              <div className="bg-gradient-to-r from-[#07152d] via-blue-900 to-blue-700 p-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                    <Award className="h-7 w-7 text-amber-300" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                      Professional Achievement
                    </p>
                    <h2 className="text-xl font-black">
                      My Shromo Certificate
                    </h2>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-blue-100">
                  আপনার পেশা, দক্ষতা, অভিজ্ঞতা এবং যাচাইকৃত অর্জনের ভিত্তিতে Shromobazar Professional Certificate।
                </p>

                <Link
                  href="/my-shromo-certificate"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-blue-900 transition hover:bg-blue-50"
                >
                  <BadgeCheck className="h-4 w-4" />
                  View My Certificate
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <Award className="h-6 w-6 text-blue-600" />
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    Skill Achievement
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    দক্ষতা ও Skill Grade
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <BriefcaseBusiness className="h-6 w-6 text-blue-600" />
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    Work Experience
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    কাজের অভিজ্ঞতা
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <ShieldCheck className="h-6 w-6 text-blue-600" />
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    Verified Achievement
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    যাচাইকৃত অর্জন
                  </p>
                </div>
              </div>
            </section>

            {/* WALLET & HISTORY */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                href="/wallet"
                className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Wallet className="h-6 w-6" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-black text-slate-900">My Wallet</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Wallet ও লেনদেন পরিচালনা
                  </p>
                </div>

                <ChevronRight className="h-5 w-5 text-slate-400" />
              </Link>

              <Link
                href="/history"
                className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm transition hover:border-amber-400 hover:bg-amber-50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <History className="h-6 w-6" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-black text-slate-900">My History</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    আপনার কার্যক্রমের ইতিহাস
                  </p>
                </div>

                <ChevronRight className="h-5 w-5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>

        {/* CREATE POST MODAL - outside tab condition */}
        {createPostOpen && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeCreatePost();
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-post-title"
              className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h2
                    id="create-post-title"
                    className="text-lg font-black text-slate-900"
                  >
                    Create Post
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    আপনার Timeline-এ নতুন কিছু প্রকাশ করুন
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeCreatePost}
                  disabled={creatingPost}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[75vh] space-y-4 overflow-y-auto p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound className="h-6 w-6 text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-900">
                      {displayName}
                    </p>

                    <select
                      value={createPostVisibility}
                      onChange={(event) =>
                        setCreatePostVisibility(event.target.value)
                      }
                      disabled={creatingPost}
                      className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600 outline-none focus:border-blue-400"
                    >
                      <option value="public">Public</option>
                      <option value="friends">Friends</option>
                      <option value="only_me">Only Me</option>
                    </select>
                  </div>
                </div>

                <textarea
                  value={createPostText}
                  onChange={(event) => setCreatePostText(event.target.value)}
                  placeholder={`কী ভাবছেন, ${displayName}?`}
                  maxLength={2000}
                  rows={5}
                  disabled={creatingPost}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white"
                />

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>আপনার মনের কথা লিখুন</span>
                  <span>{createPostText.length}/2000</span>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
                    <MapPin className="h-4 w-4 text-red-500" />
                    Location (Optional)
                  </label>

                  <input
                    type="text"
                    value={createPostLocation}
                    onChange={(event) =>
                      setCreatePostLocation(event.target.value)
                    }
                    maxLength={150}
                    placeholder="আপনার অবস্থান লিখুন..."
                    disabled={creatingPost}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                  />
                </div>

                <div className="rounded-xl border-2 border-dashed border-slate-200 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Add Photos / Videos
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        সর্বোচ্চ ৪টি Media যোগ করতে পারবেন।
                      </p>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100">
                      <Plus className="h-4 w-4" />
                      Add Media
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                        multiple
                        disabled={creatingPost || createPostFiles.length >= 4}
                        onChange={handleCreatePostFiles}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {createPostFiles.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {createPostFiles.map((file, index) => {
                        const previewUrl = URL.createObjectURL(file);
                        const videoFile = file.type.startsWith("video/");

                        return (
                          <div
                            key={`${file.name}-${index}`}
                            className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                          >
                            {videoFile ? (
                              <video
                                src={previewUrl}
                                controls
                                className="aspect-square w-full object-cover"
                              />
                            ) : (
                              <img
                                src={previewUrl}
                                alt={file.name}
                                className="aspect-square w-full object-cover"
                              />
                            )}

                            <button
                              type="button"
                              disabled={creatingPost}
                              onClick={() =>
                                setCreatePostFiles((old) =>
                                  old.filter((_, i) => i !== index)
                                )
                              }
                              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                              title="Remove media"
                            >
                              <X className="h-4 w-4" />
                            </button>

                            <div className="truncate px-2 py-1 text-[10px] text-slate-600">
                              {file.name}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {createPostFiles.length === 0 && (
                    <div className="py-5 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        ছবি অথবা ভিডিও নির্বাচন করুন
                      </p>
                    </div>
                  )}
                </div>

                {createPostError && (
                  <div className="break-words rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {createPostError}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 bg-white p-4">
                <button
                  type="button"
                  onClick={() => void handleCreatePost()}
                  disabled={
                    creatingPost ||
                    (!createPostText.trim() && createPostFiles.length === 0)
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-black text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creatingPost ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      Publish Post
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        )}

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          Shromobazar — Global Workforce & Business Platform
        </footer>
      </div>
    </main>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400 [&>svg]:h-5 [&>svg]:w-5">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-sm font-semibold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

function EmptySection({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600 [&>svg]:h-8 [&>svg]:w-8">
        {icon}
      </div>

      <h2 className="mt-4 text-xl font-black">{title}</h2>

      <p className="mt-2 text-sm text-slate-500">{description}</p>

      <p className="mt-4 text-xs text-slate-400">
        এই বিভাগের পূর্ণ Database ও Upload সুবিধা পরবর্তী ধাপে যুক্ত হবে।
      </p>
    </section>
  );
}
