import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AdLabelProps {
  label?: string;
  className?: string;
}

export function AdLabel({ label = "Sponsored Partner", className = "" }: AdLabelProps) {
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <Badge
        variant="outline"
        className="rounded-full border-border/80 bg-background/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground shadow-xs"
      >
        <span>{label}</span>
      </Badge>
      <span
        title="Sponsored partners help keep CareerPath India completely free for students across India."
        className="cursor-help text-muted-foreground/60 transition hover:text-muted-foreground"
      >
        <Info className="size-3" />
      </span>
    </div>
  );
}
