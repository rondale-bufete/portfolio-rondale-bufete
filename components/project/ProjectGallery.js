"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import ImageLightbox from "./ImageLightbox";
import { ArrowLeftIcon, ArrowRightIcon } from "../icons";

export default function ProjectGallery({ images = [], title }) {
    const swipeStartRef = useRef(null);
    const suppressClickRef = useRef(false);
    const [openIndex, setOpenIndex] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);

    if (images.length === 0) return null;

    const count = images.length;
    const previousIndex = (activeIndex + count - 1) % count;
    const nextIndex = (activeIndex + 1) % count;

    function handlePointerDown(event) {
        if (event.pointerType === "touch") {
            swipeStartRef.current = event.clientX;
            suppressClickRef.current = false;
        }
    }

    function handlePointerUp(event) {
        if (swipeStartRef.current === null) return;

        const distance = event.clientX - swipeStartRef.current;
        swipeStartRef.current = null;
        if (Math.abs(distance) < 48) return;

        suppressClickRef.current = true;
        setActiveIndex((current) => (current + (distance < 0 ? 1 : count - 1)) % count);
        window.setTimeout(() => {
            suppressClickRef.current = false;
        }, 0);
    }

    function suppressSwipeClick(event) {
        if (!suppressClickRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClickRef.current = false;
    }

    return (
        <section className="project-gallery" aria-label="Screenshots">
            <div className="project-gallery__inner">
                <div className="project-gallery__header">
                    <p>Project preview</p>
                    <p aria-live="polite" aria-label={`Screenshot ${activeIndex + 1} of ${count}`}>
                        {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                    </p>
                </div>
                <div
                    className={`project-gallery__viewport ${count === 1 ? "project-gallery__viewport--single" : ""}`}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={() => { swipeStartRef.current = null; }}
                    onClickCapture={suppressSwipeClick}
                >
                    {count > 1 && (
                        <button
                            type="button"
                            className="project-gallery__preview project-gallery__preview--previous"
                            onClick={() => setActiveIndex(previousIndex)}
                            aria-label="Previous screenshot"
                        >
                            <span className="project-gallery__preview-frame">
                                <Image
                                    src={images[previousIndex]}
                                    alt=""
                                    width={640}
                                    height={400}
                                    sizes="(max-width: 900px) 120px, 220px"
                                    className="project-gallery__preview-image"
                                />
                            </span>
                            <span className="project-gallery__preview-caption">
                                <ArrowLeftIcon size={15} />
                                {String(previousIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                            </span>
                        </button>
                    )}
                    <button
                        type="button"
                        className="project-gallery__shot"
                        onClick={() => setOpenIndex(activeIndex)}
                        aria-label={`Enlarge screenshot ${activeIndex + 1} of ${count}`}
                    >
                        <Image
                            key={images[activeIndex]}
                            src={images[activeIndex]}
                            alt=""
                            width={1600}
                            height={1000}
                            sizes="(max-width: 700px) 100vw, (max-width: 1320px) 74vw, 980px"
                            loading={activeIndex === 0 ? "eager" : "lazy"}
                            className="project-gallery__image"
                        />
                    </button>
                    {count > 1 && (
                        <button
                            type="button"
                            className="project-gallery__preview project-gallery__preview--next"
                            onClick={() => setActiveIndex(nextIndex)}
                            aria-label="Next screenshot"
                        >
                            <span className="project-gallery__preview-frame">
                                <Image
                                    src={images[nextIndex]}
                                    alt=""
                                    width={640}
                                    height={400}
                                    sizes="(max-width: 900px) 120px, 220px"
                                    className="project-gallery__preview-image"
                                />
                            </span>
                            <span className="project-gallery__preview-caption">
                                {String(nextIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                                <ArrowRightIcon size={15} />
                            </span>
                        </button>
                    )}
                </div>

                <div className="project-gallery__bar">
                    {count > 1 && (
                        <div className="project-gallery__thumbnails" role="group" aria-label="Choose a screenshot">
                            {images.map((src, index) => (
                                <button
                                    key={src}
                                    type="button"
                                    className="project-gallery__thumbnail"
                                    onClick={() => setActiveIndex(index)}
                                    aria-label={`Go to screenshot ${index + 1} of ${count}`}
                                    aria-pressed={index === activeIndex}
                                >
                                    <span className="project-gallery__thumbnail-frame">
                                        <Image
                                            src={src}
                                            alt=""
                                            width={160}
                                            height={100}
                                            sizes="84px"
                                            className="project-gallery__thumbnail-image"
                                        />
                                    </span>
                                    <span className="project-gallery__thumbnail-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                    <button
                        type="button"
                        className="project-gallery__fullscreen"
                        onClick={() => setOpenIndex(activeIndex)}
                    >
                        View fullscreen
                    </button>
                </div>
            </div>

            {openIndex !== null && (
                <ImageLightbox
                    images={images}
                    title={title}
                    index={openIndex}
                    onIndexChange={setOpenIndex}
                    onClose={() => setOpenIndex(null)}
                />
            )}
        </section>
    );
}
