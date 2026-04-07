"use client";

import { memo, useCallback } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import { cn } from "@/lib/utils";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

const CopyButton = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <button
      onClick={handleCopy}
      className="absolute right-2 top-2 rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
      aria-label="Copy code"
      tabIndex={0}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-green-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
};

const components: Components = {
  pre: ({ children, ...props }) => {
    const codeEl = children as React.ReactElement<{
      children?: string;
      className?: string;
    }>;
    const code =
      typeof codeEl === "object" && codeEl?.props?.children
        ? String(codeEl.props.children)
        : "";

    return (
      <div className="relative group">
        <pre {...props}>{children}</pre>
        <CopyButton code={code} />
      </div>
    );
  },
};

type MarkdownRendererProps = {
  content: string;
  isStreaming?: boolean;
};

export const MarkdownRenderer = memo(
  ({ content, isStreaming }: MarkdownRendererProps) => {
    if (!content) return null;

    return (
      <div
        className={cn(
          "prose prose-sm max-w-none text-foreground",
          isStreaming && "streaming-cursor"
        )}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeHighlight]}
          components={components}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  }
);

MarkdownRenderer.displayName = "MarkdownRenderer";
