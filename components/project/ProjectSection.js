// Heading in a narrow left column, content on the right — the same rhythm
// the About section uses, so long write-ups stay at a readable measure.
export default function ProjectSection({ id, title, number, children }) {
    const headingId = `${id}-heading`;

    return (
        <section id={id} className="project-section" aria-labelledby={headingId} data-reveal>
            <h2 id={headingId} className="project-section__title">
                {number && <span className="project-section__number">{number}</span>}
                <span>{title}</span>
            </h2>
            <div className="project-section__body">{children}</div>
        </section>
    );
}
