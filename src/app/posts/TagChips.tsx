import Link from 'next/link';

// Each chip links to the list filtered by that tag. Renders nothing when the
// backend sent no tags.
const TagChips = ({
  tags,
  className = '',
}: {
  tags?: string[];
  className?: string;
}) =>
  tags?.length ? (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="태그">
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/posts?tag=${encodeURIComponent(tag)}`}
            className="inline-block rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-text-muted transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  ) : null;

export default TagChips;
