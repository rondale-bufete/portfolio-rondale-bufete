"use client";

import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

const GRID_SIZE = 32;

// A drafting-lamp highlight that follows the cursor across the blueprint grid
// behind the public site. It writes CSS variables straight onto its own element, so
// moving the mouse never re-renders React. Mouse/trackpad only.
export default function PointerSpotlight() {
    const layerRef = useRef(null);

    useEffect(() => {
        const layer = layerRef.current;
        const host = layer?.parentElement;
        if (!layer || !host || prefersReducedMotion() || !hasFinePointer()) return;

        // The lamp stays in the viewport, but its grid scrolls with the site.
        function alignGrid() {
            const { left, top } = host.getBoundingClientRect();
            layer.style.setProperty("--grid-x", `${left % GRID_SIZE}px`);
            layer.style.setProperty("--grid-y", `${top % GRID_SIZE}px`);
        }

        let frame = 0;
        function handleMove(event) {
            if (event.pointerType === "touch") return handleLeave();
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                layer.style.setProperty("--spot-x", `${event.clientX}px`);
                layer.style.setProperty("--spot-y", `${event.clientY}px`);
                layer.dataset.active = "true";
            });
        }
        function handleLeave() {
            cancelAnimationFrame(frame);
            delete layer.dataset.active;
        }

        alignGrid();
        host.addEventListener("pointermove", handleMove);
        host.addEventListener("pointerleave", handleLeave);
        window.addEventListener("resize", alignGrid);
        window.addEventListener("scroll", alignGrid, { passive: true });
        window.addEventListener("blur", handleLeave);
        return () => {
            cancelAnimationFrame(frame);
            host.removeEventListener("pointermove", handleMove);
            host.removeEventListener("pointerleave", handleLeave);
            window.removeEventListener("resize", alignGrid);
            window.removeEventListener("scroll", alignGrid);
            window.removeEventListener("blur", handleLeave);
        };
    }, []);

    return <div ref={layerRef} className="pointer-spotlight" aria-hidden="true" />;
}
