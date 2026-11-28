import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

const { supabaseProfile } = vi.hoisted(() => ({
    supabaseProfile: vi.fn(),
}));

vi.mock("./ui/Toaster", () => ({ ToastProvider: ({ children }) => children }));
vi.mock("@/lib/supabase/admin", () => ({
    supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: supabaseProfile }) }) }) },
}));

const { default: AdminRootLayout } = await import("./layout");

describe("AdminRootLayout theme", () => {
    beforeEach(() => {
        supabaseProfile.mockReset();
    });

    it("applies the saved dark theme to the admin site", async () => {
        supabaseProfile.mockResolvedValue({ data: { theme: "dark" }, error: null });

        const { container } = render(await AdminRootLayout({ children: <main>Admin content</main> }));

        expect(container.querySelector(".admin-shell")).toHaveAttribute("data-theme", "dark");
    });

    it("defaults the admin site to light when no dark theme is saved", async () => {
        supabaseProfile.mockResolvedValue({ data: { name: "Rondale" }, error: null });

        const { container } = render(await AdminRootLayout({ children: <main>Admin content</main> }));

        expect(container.querySelector(".admin-shell")).toHaveAttribute("data-theme", "light");
    });
});
