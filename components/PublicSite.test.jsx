import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
    usePathname: () => "/",
}));

const { default: PublicSite } = await import("./PublicSite");

describe("PublicSite chat widget", () => {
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
