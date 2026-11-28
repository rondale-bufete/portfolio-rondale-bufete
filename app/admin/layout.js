import { ToastProvider } from "./ui/Toaster";
import { supabaseAdmin } from "@/lib/supabase/admin";

// This layout also covers the client-rendered login page.
export const dynamic = "force-dynamic";

export const metadata = {
    title: "Admin",
    robots: { index: false, follow: false },
};

export default async function AdminRootLayout({ children }) {
    const { data: profile, error } = await supabaseAdmin.from("profile").select("*").eq("id", 1).maybeSingle();

    if (error) console.error("Failed to load admin theme:", error.message);

    return (
        <div className="admin-shell" data-theme={profile?.theme === "dark" ? "dark" : "light"}>
            <ToastProvider>{children}</ToastProvider>
        </div>
    );
}
