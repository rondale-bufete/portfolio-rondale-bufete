import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("next/navigation", () => ({
    usePathname: () => "/",
}));

const { default: PublicSite } = await import("./PublicSite");

describe("PublicSite", () => {
    it("tracks the pointer outside the hero and keeps the grid aligned on scroll", async () => {
        vi.stubGlobal("matchMedia", (query) => ({
            matches: query.includes("pointer: fine"),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }));
        try {
            const { container } = render(<PublicSite profile={{ name: "Rondale" }}><section>Contact</section></PublicSite>);
            const site = container.querySelector(".portfolio-site");
            const layer = site.querySelector(":scope > .pointer-spotlight");
            screen.getByText("Contact").dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 120, clientY: 240 }));
            await waitFor(() => expect(layer).toHaveAttribute("data-active"));
            site.getBoundingClientRect = () => ({ left: 0, top: -650 });
            fireEvent.scroll(window);
            expect(layer.style.getPropertyValue("--grid-y")).toBe("-10px");
            expect(layer.style.getPropertyValue("--spot-y")).toBe("240px");
            fireEvent.pointerLeave(site);
            expect(layer).not.toHaveAttribute("data-active");
        } finally {
            vi.unstubAllGlobals();
        }
    });

    it("defaults the public theme to light", () => {
        const { container } = render(<PublicSite profile={{ name: "Rondale" }} />);
        expect(container.querySelector(".portfolio-site")).toHaveAttribute("data-theme", "light");
    });

    it("applies the admin-selected dark theme", () => {
        const { container } = render(<PublicSite profile={{ name: "Rondale", theme: "dark" }} />);
        expect(container.querySelector(".portfolio-site")).toHaveAttribute("data-theme", "dark");
    });

    it("shows the chat widget by default", () => {
        render(<PublicSite profile={{ name: "Rondale" }} />);
        expect(screen.getByRole("button", { name: "Open chat" })).toBeInTheDocument();
    });

    it("hides the chat widget when the admin turned it off", () => {
        render(<PublicSite profile={{ name: "Rondale", chatVisible: false }} />);
        expect(screen.queryByRole("button", { name: "Open chat" })).not.toBeInTheDocument();
    });
});
