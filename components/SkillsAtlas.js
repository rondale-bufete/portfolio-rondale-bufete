import styles from "./SkillsAtlas.module.css";
import TechIcon from "./TechIcon";

export default function SkillsAtlas({ skills }) {
    return (
        <div className={styles.index}>
            <div className={styles.groups}>
                {skills.map(({ category, items }, position) => (
                    <section key={category} aria-label={category} className={styles.group} data-reveal>
                        <h3 className={styles.heading}>
                            <span className={styles.number} aria-hidden="true">
                                {String(position + 1).padStart(2, "0")}
                            </span>
                            {category}
                        </h3>
                        <ul>
                            {items.map((item, index) => (
                                <li key={item} style={{ "--delay": Math.min(index, 6) * 24 + "ms" }}>
                                    <TechIcon name={item} />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}
