import { motion } from "framer-motion";

export default function ProductSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div
      className="bg-card rounded-lg overflow-hidden border border-border"
    >
      <div className="aspect-square bg-muted animate-pulse" />
      <div className="p-4 space-y-4">
        {/* Name Skeleton */}
        <div className="h-6 bg-muted/60 rounded-md animate-pulse w-3/4" />
        
        {/* Category/Weight Skeleton */}
        <div className="flex justify-between items-center bg-muted animate-pulse h-4 rounded-md opacity-40" />
        
        {/* Price and Cart Skeleton */}
        <div className="flex justify-between items-center pt-2">
          <div className="h-8 bg-muted/80 rounded-md animate-pulse w-1/2" />
          <div className="h-10 w-10 bg-muted rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  );
}
