/** Natural wrapping and one accessible reading, even before animation initializes. */
export function ScrollText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`cinema-scroll-text ${className}`} data-scroll-text>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/\s+/).filter(Boolean).map((word, index) => (
          <span key={`${index}-${word}`} className="cinema-scroll-word">{word}{" "}</span>
        ))}
      </span>
    </p>
  );
}