"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import { ArrowDownIcon, MailIcon, EyeIcon } from "./icons";
import { initials } from "@/lib/format";
import ResumeModal from "./ResumeModal";
import { track } from "@vercel/analytics/react";

// Numbers like "300+", "+60%" or "200+" count up on load; anything else
// (a comma, a decimal, plain text) is shown as written.
const COUNTABLE_STAT = /^(\D*?)(\d{1,6})(\D*)$/;

function sentenceCase(text) {
    const value = (text || "").trim().toLowerCase();
    return value.charAt(0).toUpperCase() + value.slice(1);
}

// Each word rises from behind its own clipping line, one after another.
function RevealWords({ text, startDelay = 0, step = 90 }) {
    return (text || "")
        .split(/\s+/)
        .filter(Boolean)
        .map((word, index) => (
            <Fragment key={`${word}-${index}`}>
                {index > 0 && " "}
                <span className="word-reveal">
                    <span style={{ "--delay": `${startDelay + index * step}ms` }}>{word}</span>
                </span>
            </Fragment>
        ));
}

// The count is drawn by CSS (a registered custom property animated from 0),
// so it needs no JavaScript and can't flash the wrong number; screen readers
// get the plain value.
function StatValue({ value, index }) {
    const match = value.match(COUNTABLE_STAT);
    if (!match) return <strong className="hero-stats__value">{value}</strong>;

    const [, prefix, digits, suffix] = match;
    return (
        <strong className="hero-stats__value">
            <span className="sr-only">{value}</span>
            <span aria-hidden="true">
                {prefix}
                <span className="count-up" style={{ "--count-to": Number(digits), "--delay": `${650 + index * 120}ms` }} />
                {suffix}
            </span>
        </strong>
    );
}

export default function Hero({ profile, projects = [] }) {
    const [showResume, setShowResume] = useState(false);
    if (!profile) return null;

    const stats = profile.stats ?? [];
    const heroImage = profile.photo || projects[0]?.imageUrl;
    const available = profile.available !== false;
    const names = (profile.name || "").trim().split(/\s+/);
    const lastWord = names.length > 1 ? names.pop() : null;

    return (
        <>
        <section id="work" className="hero" aria-labelledby="hero-title">
            <div className="container hero__inner">
                <div className="hero__copy">
                    {profile.role && <p className="hero__role">{profile.role}</p>}

                    <h1 id="hero-title" className="hero__title">
                        <RevealWords text={names.join(" ")} startDelay={60} />
                        {lastWord && <> <span className="hero__accent"><RevealWords text={lastWord} startDelay={220} /></span></>}
                    </h1>
                    {profile.tagline && <p className="hero__tagline">{profile.tagline}</p>}
                    {profile.bio && <p className="hero__bio">{profile.bio}</p>}

                    <div className="hero__actions">
                        {available ? (
                            <a href="#contact" className="button button--primary">
                                <MailIcon size={17} />
                                Let’s work together
                            </a>
                        ) : (
                            <a href="#projects" className="button button--primary">
                                View my projects
                                <ArrowDownIcon size={16} />
                            </a>
                        )}
                        {available ? (
                            <a href="#projects" className="button button--ghost">
                                View my projects
                                <ArrowDownIcon size={16} />
                            </a>
                        ) : (
                            <a href="#about" className="button button--ghost">
                                About me
                            </a>
                        )}
                        {profile.resumeUrl && (
                            <button type="button" onClick={() => {
                                try {
                                    track("Resume preview opened", { location: "hero" });
                                } catch {
                                    // Analytics must never block resume access.
                                }
                                setShowResume(true);
                            }} className="hero__resume">
                                <EyeIcon size={17} />
                                View resume
                            </button>
                        )}
                    </div>
                </div>

                <figure className="hero__portrait">
                    <div className={`hero__frame${profile.photo ? "" : " hero__frame--preview"}`}>
                        {heroImage ? (
                            <Image
                                src={heroImage}
                                alt={profile.photo ? `${profile.name} portrait` : `${projects[0]?.title} project preview`}
                                fill
                                preload
                                sizes="(max-width: 700px) 104px, (max-width: 1000px) 38vw, 360px"
                                className="hero__image"
                            />
                        ) : (
                            <div className="hero__initials" aria-hidden="true">
                                {initials(profile.name)}
                            </div>
                        )}
                    </div>
                    {(profile.available || profile.location) && (
                        <figcaption className="hero__caption">
                            {profile.available && (
                                <span className="hero__status">
                                    <span className="hero__status-dot" aria-hidden="true" />
                                    {sentenceCase(profile.statusLabel) || "Open to work"}
                                </span>
                            )}
                            {profile.location && <span className="hero__location">{profile.location}</span>}
                        </figcaption>
                    )}
                </figure>
            </div>

            {stats.length > 0 && (
                <div className="container">
                    <ul className="hero-stats" aria-label="Highlights">
                        {stats.map((stat, index) => (
                            <li key={`${stat.value}-${stat.label}`}>
                                <StatValue value={stat.value} index={index} /> <span>{stat.label}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
        {showResume && <ResumeModal profile={profile} onClose={() => setShowResume(false)} />}
        </>
    );
}
