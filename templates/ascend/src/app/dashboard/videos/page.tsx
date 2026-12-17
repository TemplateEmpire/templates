import type { Metadata } from "next";
import { PlayCircle, Eye, Upload } from "lucide-react";
import { videos } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Video Library" };

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VideosPage() {
  const totalMinutes = Math.round(videos.reduce((s, v) => s + v.duration, 0) / 60);
  const totalViews = videos.reduce((s, v) => s + v.views, 0);

  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-(--text-primary)">Video Library</h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            {videos.length} videos &middot; {totalMinutes} minutes &middot; {totalViews.toLocaleString("en-US")} views
          </p>
        </div>
        <Button size="sm">
          <Upload className="h-3.5 w-3.5 mr-1.5" aria-hidden />
          Upload video
        </Button>
      </div>

      {/* Video grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((video) => (
          <div key={video.id} className="panel overflow-hidden group cursor-pointer hover:shadow-md transition-shadow">
            {/* Thumbnail placeholder */}
            <div
              className="relative aspect-video flex items-center justify-center"
              style={{ background: video.thumbnail }}
            >
              <PlayCircle className="h-10 w-10 text-white/80 group-hover:text-white group-hover:scale-110 transition-all" aria-hidden />
              <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
                {formatDuration(video.duration)}
              </span>
            </div>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-(--text-primary) line-clamp-2 mb-1 group-hover:text-(--brand-accent-text) transition-colors">
                {video.title}
              </h3>
              <p className="text-[10px] text-(--text-tertiary) mb-2">{video.instructor}</p>
              <div className="flex items-center justify-between">
                <Badge variant="default" className="text-[9px]">{video.course.slice(0, 20)}</Badge>
                <span className="flex items-center gap-1 text-[10px] text-(--text-tertiary)">
                  <Eye className="h-2.5 w-2.5" aria-hidden />
                  {video.views.toLocaleString("en-US")}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
