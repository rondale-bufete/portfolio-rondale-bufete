"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin, uploadAsset, deleteAsset } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { isValidEmail, isValidUrl } from "@/lib/validation";
import { parseStatsForm } from "@/lib/profileStats";

export async function updateProfileAction(formData) {
    await requireAdmin();

    const email = formData.get("email")?.toString() || "";
    const github = formData.get("github")?.toString() || "";
    const linkedin = formData.get("linkedin")?.toString() || "";
    const facebook = formData.get("facebook")?.toString() || "";
    const instagram = formData.get("instagram")?.toString() || "";
    const themeValue = formData.get("theme");
    const theme = themeValue === null ? undefined : themeValue.toString();

    if (!isValidEmail(email)) throw new Error("Please enter a valid email address.");
    if (!isValidUrl(github)) throw new Error("GitHub URL must be a valid http(s) link.");
    if (!isValidUrl(linkedin)) throw new Error("LinkedIn URL must be a valid http(s) link.");
    if (!isValidUrl(facebook)) throw new Error("Facebook URL must be a valid http(s) link.");
    if (!isValidUrl(instagram)) throw new Error("Instagram URL must be a valid http(s) link.");
    if (theme !== undefined && theme !== "light" && theme !== "dark") {
        throw new Error("Theme must be light or dark.");
    }
    // Only present once the profile_stats migration has run (the form hides the
    // inputs until then), so older databases keep saving without the column.
    const stats = formData.has("stat_value_1") ? parseStatsForm(formData) : undefined;

    const photoFile = formData.get("photo");
    const resumeFile = formData.get("resume");
    const existingPhotoUrl = formData.get("existing_photo_url")?.toString() || "";
    const existingResumeUrl = formData.get("existing_resume_url")?.toString() || "";

    const [photoUrl, resumeUrl] = await Promise.all([
        uploadAsset(photoFile, "profile"),
        uploadAsset(resumeFile, "profile"),
    ]);

    const patch = {
        id: 1,
        name: formData.get("name")?.toString() || "",
        role: formData.get("role")?.toString() || "",
        tagline: formData.get("tagline")?.toString() || "",
        bio: formData.get("bio")?.toString() || "",
        email,
        github,
        linkedin,
        facebook,
        instagram,
        resume_url: resumeUrl || existingResumeUrl,
        photo_url: photoUrl || existingPhotoUrl,
        location: formData.get("location")?.toString() || "",
        status_label: formData.get("status_label")?.toString() || "Open to work",
        available: formData.get("available") === "on",
        ...(theme !== undefined && { theme }),
        ...(stats && { stats }),
        updated_at: new Date().toISOString(),
    };

    if (formData.has("chat_preferred_roles")) {
        patch.chat_job_availability = formData.get("chat_job_availability")?.toString().trim() || "";
        patch.chat_preferred_roles = formData.get("chat_preferred_roles")?.toString().trim() || "";
        patch.chat_work_arrangements = formData.get("chat_work_arrangements")?.toString().trim() || "";
        patch.chat_start_availability = formData.get("chat_start_availability")?.toString().trim() || "";
        patch.chat_relocation = formData.get("chat_relocation")?.toString().trim() || "";
    }

    const { error } = await supabaseAdmin.from("profile").upsert(patch);
    if (error) throw new Error(error.message);

    if (photoUrl && existingPhotoUrl && photoUrl !== existingPhotoUrl) {
        await deleteAsset(existingPhotoUrl);
    }
    if (resumeUrl && existingResumeUrl && resumeUrl !== existingResumeUrl) {
        await deleteAsset(existingResumeUrl);
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/profile");
}

// Set the desired state so duplicate submissions cannot reverse it.
export async function setChatWidgetVisibilityAction(visible) {
    await requireAdmin();

    const { error } = await supabaseAdmin
        .from("profile")
        .update({ chat_visible: Boolean(visible) })
        .eq("id", 1);
    if (error) throw new Error(error.message);

    // Refresh every public page because the widget appears across the site.
    revalidatePath("/", "layout");
}
