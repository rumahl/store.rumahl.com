import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, {defaultSchema} from "rehype-sanitize";
import remarkGemoji from "remark-gemoji";
import remarkGfm from "remark-gfm";

/**
 * Release notes arrive as upstream Markdown, with occasional inline HTML from
 * GitHub release exports (for example the Ollama release image). Render the
 * useful subset and sanitize everything before it reaches the DOM.
 */
const schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "img"],
  attributes: {
    ...defaultSchema.attributes,
    img: [...(defaultSchema.attributes?.img ?? []), "src", "alt", "title", "width", "height"],
  },
  protocols: {
    ...defaultSchema.protocols,
    src: [...(defaultSchema.protocols?.src ?? []), "http", "https"],
  },
};

export function ReleaseNotes({source, className}: {source: string; className?: string}) {
  if (!source.trim()) return null;
  return <div className={`release-notes${className ? ` ${className}` : ""}`}>
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkGemoji]}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}
      components={{
        a: ({node: _node, ...props}) => <a {...props} target="_blank" rel="noreferrer noopener" />,
        img: ({node: _node, ...props}) => <img {...props} loading="lazy" decoding="async" referrerPolicy="no-referrer" />,
      }}
    >{source}</ReactMarkdown>
  </div>;
}
