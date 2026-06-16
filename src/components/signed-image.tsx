import { useEffect, useState } from "react";
import { getSignedUrl } from "@/lib/storage";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

export function SignedImage({
  path,
  alt,
  className,
  fallbackIcon = true,
}: {
  path?: string | null;
  alt?: string;
  className?: string;
  fallbackIcon?: boolean;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let mounted = true;
    if (!path) { setUrl(null); return; }
    getSignedUrl(path).then((u) => { if (mounted) setUrl(u); });
    return () => { mounted = false; };
  }, [path]);

  if (!url) {
    return (
      <div className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}>
        {fallbackIcon && <User className="h-1/2 w-1/2 opacity-50" />}
      </div>
    );
  }
  return <img src={url} alt={alt ?? ""} className={cn("object-cover", className)} />;
}
