
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const BUCKET = "avatars";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type Folder = "profile" | "cover" | "gallery";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Supabase environment variables are missing.");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function authenticate(
  request: NextRequest,
  admin: ReturnType<typeof getSupabaseAdmin>,
) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7).trim();

  if (!token) return null;

  const { data, error } = await admin.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

function isImage(value: FormDataEntryValue | null): value is File {
  return (
    typeof File !== "undefined" &&
    value instanceof File &&
    value.size > 0
  );
}

function getExtension(type: string) {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

async function ensureBucket(
  admin: ReturnType<typeof getSupabaseAdmin>,
) {
  const { data: buckets, error } =
    await admin.storage.listBuckets();

  if (error) {
    throw new Error(`Storage check failed: ${error.message}`);
  }

  if (!buckets?.some((bucket) => bucket.name === BUCKET)) {
    const { error: createError } =
      await admin.storage.createBucket(BUCKET, {
        public: true,
      });

    if (createError) {
      const message = createError.message.toLowerCase();

      if (!message.includes("already exists")) {
        throw new Error(
          `Storage bucket creation failed: ${createError.message}`,
        );
      }
    }
  }
}

async function uploadImage(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  file: File,
  folder: Folder,
) {
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("প্রতিটি ছবি ৫ MB-এর ছোট হতে হবে।");
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      "শুধু JPG, PNG অথবা WebP ছবি আপলোড করা যাবে।",
    );
  }

  await ensureBucket(admin);

  const extension = getExtension(file.type);

  const filePath =
    `${userId}/${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { error } = await admin.storage
    .from(BUCKET)
    .upload(filePath, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`ছবি আপলোড হয়নি: ${error.message}`);
  }

  const { data } = admin.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  return {
    url: data.publicUrl,
    path: filePath,
  };
}

async function getExistingProfile(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
) {
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Profile read failed: ${error.message}`);
  }

  return data;
}

async function getEmployer(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
) {
  const { data, error } = await admin
    .from("employers")
    .select(
      "id, profile_id, employer_type, company_name, description",
    )
    .eq("profile_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Employer load failed: ${error.message}`);
  }

  return data;
}

async function getGallery(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
) {
  const { data, error } = await admin
    .from("profile_photos")
    .select("id, photo_url, caption, created_at")
    .eq("profile_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Gallery load failed: ${error.message}`);
  }

  return data || [];
}

// GET: Load My Profile
export async function GET(request: NextRequest) {
  try {
    const admin = getSupabaseAdmin();
    const user = await authenticate(request, admin);

    if (!user) {
      return NextResponse.json(
        { error: "আপনার Login Session পাওয়া যায়নি।" },
        { status: 401 },
      );
    }

    let profile = await getExistingProfile(admin, user.id);

    // Create profile if missing
    if (!profile) {
      const metadata = user.user_metadata || {};

      const name =
        metadata.full_name ||
        metadata.name ||
        [
          metadata.first_name,
          metadata.last_name,
        ]
          .filter(Boolean)
          .join(" ") ||
        user.email?.split("@")[0] ||
        "Shromobazar Member";

      const metadataType = metadata.user_type;

      const userType = [
        "worker",
        "employer",
        "customer",
      ].includes(metadataType)
        ? metadataType
        : "customer";

      const { data: newProfile, error: createError } =
        await admin
          .from("profiles")
          .upsert(
            {
              id: user.id,
              name,
              phone: user.phone || metadata.phone || null,
              user_type: userType,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" },
          )
          .select("*")
          .single();

      if (createError) {
        console.error(
          "Profile creation error:",
          createError,
        );

        return NextResponse.json(
          {
            error: "Profile তৈরি করা যায়নি।",
            details: createError.message,
          },
          { status: 500 },
        );
      }

      profile = newProfile;
    }

    const employer = await getEmployer(admin, user.id);
    const photos = await getGallery(admin, user.id);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email || "",
      },
      profile,
      employer: employer || null,
      photos,
      galleryError: null,
    });
  } catch (error) {
    console.error("Profile GET error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Profile load failed.",
      },
      { status: 500 },
    );
  }
}

// PATCH: Update My Profile
export async function PATCH(request: NextRequest) {
  try {
    const admin = getSupabaseAdmin();
    const user = await authenticate(request, admin);

    if (!user) {
      return NextResponse.json(
        { error: "আপনার Login Session পাওয়া যায়নি।" },
        { status: 401 },
      );
    }

    const formData = await request.formData();

    const existingProfile = await getExistingProfile(
      admin,
      user.id,
    );

    // Validate gallery before saving profile
    const galleryEntries = formData.getAll("galleryPhotos");
    const galleryFiles: File[] = [];

    for (const entry of galleryEntries) {
      if (!isImage(entry)) continue;

      if (entry.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          {
            error: "প্রতিটি ছবি ৫ MB-এর ছোট হতে হবে।",
          },
          { status: 400 },
        );
      }

      if (!ALLOWED_TYPES.includes(entry.type)) {
        return NextResponse.json(
          {
            error: "শুধু JPG, PNG অথবা WebP ছবি আপলোড করা যাবে।",
          },
          { status: 400 },
        );
      }

      galleryFiles.push(entry);
    }

    if (galleryFiles.length > 10) {
      return NextResponse.json(
        {
          error: "একবারে সর্বোচ্চ ১০টি ছবি আপলোড করতে পারবেন।",
        },
        { status: 400 },
      );
    }

    const name = String(
      formData.get("name") ??
        existingProfile?.name ??
        "",
    ).trim();

    const phone = String(
      formData.get("phone") ??
        existingProfile?.phone ??
        "",
    ).trim();

    const location = String(
      formData.get("location") ??
        existingProfile?.location ??
        "",
    ).trim();

    if (!name) {
      return NextResponse.json(
        { error: "নাম দিন।" },
        { status: 400 },
      );
    }

    const userType = String(
      formData.get("userType") ??
        existingProfile?.user_type ??
        "customer",
    ).trim();

    if (
      !["worker", "employer", "customer"].includes(userType)
    ) {
      return NextResponse.json(
        { error: "Invalid account type." },
        { status: 400 },
      );
    }

    const occupation = String(
      formData.get("occupation") ?? "",
    ).trim();

    const employerType = String(
      formData.get("employerType") ??
        existingProfile?.employer_type ??
        "",
    ).trim();

    const companyName = String(
      formData.get("companyName") ?? "",
    ).trim();

    const description = String(
      formData.get("description") ?? "",
    ).trim();

    // Preserve existing profile and cover photos
    let avatarUrl = existingProfile?.avatar_url || null;
    let coverUrl = existingProfile?.cover_url || null;

    // Upload profile photo
    const profilePhoto = formData.get("photo");

    if (isImage(profilePhoto)) {
      const uploaded = await uploadImage(
        admin,
        user.id,
        profilePhoto,
        "profile",
      );

      avatarUrl = uploaded.url;
    }

    // Upload cover photo
    const coverPhoto = formData.get("coverPhoto");

    if (isImage(coverPhoto)) {
      const uploaded = await uploadImage(
        admin,
        user.id,
        coverPhoto,
        "cover",
      );

      coverUrl = uploaded.url;
    }

    // Preserve worker sub-category
    const subCategoryValue = formData.get(
      "workerSubCategory",
    );

    const workerSubCategory =
      subCategoryValue !== null
        ? String(subCategoryValue).trim() || null
        : existingProfile?.worker_sub_category || null;

    const profilePayload = {
      id: user.id,
      name,
      phone: phone || null,
      location: location || null,
      user_type: userType,

      worker_category:
        userType === "worker"
          ? occupation ||
            existingProfile?.worker_category ||
            null
          : null,

      worker_sub_category:
        userType === "worker"
          ? workerSubCategory
          : null,

      employer_type:
        userType === "employer"
          ? employerType || null
          : null,

      avatar_url: avatarUrl,
      cover_url: coverUrl,
      updated_at: new Date().toISOString(),
    };

    const { data: savedProfile, error: saveError } =
      await admin
        .from("profiles")
        .upsert(profilePayload, {
          onConflict: "id",
        })
        .select("*")
        .single();

    if (saveError) {
      console.error("Profile save error:", saveError);

      return NextResponse.json(
        {
          error: "Profile save failed.",
          details: saveError.message,
        },
        { status: 500 },
      );
    }

    // Save employer information
    let savedEmployer = null;

    if (userType === "employer") {
      const { data, error } = await admin
        .from("employers")
        .upsert(
          {
            profile_id: user.id,
            employer_type: employerType || "business",
            company_name: companyName || name,
            description: description || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "profile_id" },
        )
        .select(
          "id, profile_id, employer_type, company_name, description",
        )
        .single();

      if (error) {
        console.error("Employer save error:", error);

        return NextResponse.json(
          {
            error: "Employer profile save failed.",
            details: error.message,
          },
          { status: 500 },
        );
      }

      savedEmployer = data;
    } else {
      savedEmployer = await getEmployer(admin, user.id);
    }

    // Upload and save gallery photos
    const savedPhotos = [];

    for (const file of galleryFiles) {
      const uploaded = await uploadImage(
        admin,
        user.id,
        file,
        "gallery",
      );

      const { data: photoRow, error: photoError } =
        await admin
          .from("profile_photos")
          .insert({
            profile_id: user.id,
            photo_url: uploaded.url,
            storage_path: uploaded.path,
          })
          .select(
            "id, photo_url, caption, created_at",
          )
          .single();

      if (photoError) {
        console.error("Gallery save error:", photoError);

        // Remove uploaded file if database insert fails
        await admin.storage
          .from(BUCKET)
          .remove([uploaded.path]);

        return NextResponse.json(
          {
            error: "Gallery photo record save failed.",
            details: photoError.message,
          },
          { status: 500 },
        );
      }

      savedPhotos.push(photoRow);
    }

    // Return complete gallery
    const allPhotos = await getGallery(admin, user.id);

    return NextResponse.json({
      success: true,
      message: "Profile successfully updated.",
      profile: savedProfile,
      employer: savedEmployer,
      photos: allPhotos,
      galleryError: null,
    });
  } catch (error) {
    console.error("Profile PATCH error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Profile update failed.",
      },
      { status: 500 },
    );
  }
}
