import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon, ArrowRightIcon } from "../icons";

function PagerProject({ project, direction }) {
    const isNext = direction === "next";

    return (
        <>
            <span className="project-pager__label">
                {isNext ? (
                    <>
                        Next project
                        <ArrowRightIcon size={16} />
                    </>
                ) : (
                    <>
                        <ArrowLeftIcon size={16} />
                        Previous project
                    </>
                )}
            </span>
            <span className="project-pager__content">
                {!isNext && project.imageUrl && (
                    <span className="project-pager__media">
                        <Image
                            src={project.imageUrl}
                            alt=""
                            fill
                            sizes="160px"
                            className="project-pager__image"
                        />
                    </span>
                )}
                <span className="project-pager__title">{project.title}</span>
                {isNext && project.imageUrl && (
                    <span className="project-pager__media">
                        <Image
                            src={project.imageUrl}
                            alt=""
                            fill
                            sizes="160px"
                            className="project-pager__image"
                        />
                    </span>
                )}
            </span>
        </>
    );
}

export default function ProjectPager({ previous, next }) {
    if (!previous && !next) return null;

    return (
        <nav className="project-pager" aria-label="More projects" data-reveal>
            {previous ? (
                <Link
                    href={`/projects/${previous.id}`}
                    className="project-pager__link"
                    aria-label={`Previous project ${previous.title}`}
                >
                    <PagerProject project={previous} direction="previous" />
                </Link>
            ) : (
                <span aria-hidden="true" />
            )}
            {next && (
                <Link
                    href={`/projects/${next.id}`}
                    className="project-pager__link project-pager__link--next"
                    aria-label={`Next project ${next.title}`}
                >
                    <PagerProject project={next} direction="next" />
                </Link>
            )}
        </nav>
    );
}
