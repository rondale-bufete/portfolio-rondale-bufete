import { splitHighlight } from "@/lib/projectDetail";

export default function ProjectHighlights({ highlights }) {
    return (
        <ul className="project-highlights">
            {highlights.map((highlight, index) => {
                const { label, text } = splitHighlight(highlight);
                return (
                    <li key={index} className="project-highlights__item">
                        <span className="project-highlights__number" aria-hidden="true">
                            {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="project-highlights__copy">
                            {label && <strong className="project-highlights__label">{label}</strong>}
                            <span>{text}</span>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
