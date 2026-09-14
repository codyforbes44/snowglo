import { Link2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function SharePost({ postId, author }: { postId: string; author: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/community#post-${postId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${author} on the Cuddle House wall`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user dismissed the share sheet */
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-9 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/50 transition-colors hover:text-accent-gold focus-visible:text-accent-gold"
    >
      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
