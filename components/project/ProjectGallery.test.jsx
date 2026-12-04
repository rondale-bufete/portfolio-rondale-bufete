import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectGallery from "./ProjectGallery";

const images = ["/shots/one.png", "/shots/two.png", "/shots/three.png"];

describe("ProjectGallery", () => {
    it("renders nothing when the project has no screenshots", () => {
        const { container } = render(<ProjectGallery images={[]} title="App" />);
        expect(container).toBeEmptyDOMElement();
    });

    it("shows a primary screenshot, side previews, an index, and screenshot navigation", () => {
        render(<ProjectGallery images={images} title="App" />);
        expect(screen.getAllByRole("button", { name: /enlarge screenshot/i })).toHaveLength(1);
        expect(screen.getByText("01 / 03")).toBeInTheDocument();
        expect(screen.getByRole("group", { name: "Choose a screenshot" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Previous screenshot" })).toBeEnabled();
        expect(screen.getByRole("button", { name: "Next screenshot" })).toBeEnabled();
    });

    it("shows a one-of-one index for a single screenshot", () => {
        render(<ProjectGallery images={["/shots/one.png"]} title="App" />);
        expect(screen.getByText("01 / 01")).toBeInTheDocument();
        expect(screen.queryByRole("group", { name: "Choose a screenshot" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Previous screenshot" })).not.toBeInTheDocument();
    });

    it("updates the active screenshot from thumbnails and opens it fullscreen", async () => {
        const user = userEvent.setup();
        render(<ProjectGallery images={images} title="App" />);

        await user.click(screen.getByRole("button", { name: "Go to screenshot 3 of 3" }));
        expect(screen.getByText("03 / 03")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Go to screenshot 3 of 3" })).toHaveAttribute("aria-pressed", "true");

        await user.click(screen.getByRole("button", { name: "View fullscreen" }));
        expect(screen.getByRole("dialog", { name: "App screenshot 3 of 3" })).toBeInTheDocument();
    });

    it("opens the chosen screenshot in a viewer, steps through with arrow keys, and closes with Escape", async () => {
        const user = userEvent.setup();
        render(<ProjectGallery images={images} title="App" />);

        await user.click(screen.getByRole("button", { name: "Go to screenshot 2 of 3" }));
        await user.click(screen.getByRole("button", { name: "Enlarge screenshot 2 of 3" }));
        expect(screen.getByRole("dialog", { name: "App screenshot 2 of 3" })).toBeInTheDocument();

        await user.keyboard("{ArrowRight}");
        expect(screen.getByRole("dialog", { name: "App screenshot 3 of 3" })).toBeInTheDocument();

        await user.keyboard("{ArrowRight}");
        expect(screen.getByRole("dialog", { name: "App screenshot 1 of 3" })).toBeInTheDocument();

        await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Previous screenshot" }));
        expect(screen.getByRole("dialog", { name: "App screenshot 3 of 3" })).toBeInTheDocument();

        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});
