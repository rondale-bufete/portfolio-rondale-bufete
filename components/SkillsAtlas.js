import styles from "./SkillsAtlas.module.css";
import TechIcon from "./TechIcon";

export default function SkillsAtlas({ skills }) {
    return (
        <div className={styles.index}>
            {skills.map(({ category, items }) => (
                <section key={category} aria-label={category} className={styles.row} data-reveal>
                    <h3>{category}</h3>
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
    );
}
