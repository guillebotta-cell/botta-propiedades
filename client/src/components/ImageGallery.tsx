import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X, Expand, ZoomIn, ZoomOut, RotateCcw, Play, Video } from "lucide-react";
import { cn } from "@/lib/utils";

interface MediaItem {
  type: "image" | "video";
  url: string;
  thumbnail?: string;
}

interface ImageGalleryProps {
  images: string[];
  videos?: string[];
  title?: string;
}

// Helper to detect video type and extract embed URL
function parseVideoUrl(url: string): { type: "youtube" | "vimeo" | "direct"; embedUrl: string; thumbnail: string } | null {
  if (!url) return null;
  
  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (youtubeMatch) {
    const videoId = youtubeMatch[1];
    return {
      type: "youtube",
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
      thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    };
  }
  
  // Vimeo
  const vimeoMatch = url.match(/(?:vimeo\.com\/)(\d+)/);
  if (vimeoMatch) {
    const videoId = vimeoMatch[1];
    return {
      type: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${videoId}?autoplay=1`,
      thumbnail: `https://vumbnail.com/${videoId}.jpg`,
    };
  }
  
  // Direct video file
  if (url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i)) {
    return {
      type: "direct",
      embedUrl: url,
      thumbnail: "", // Will use default video thumbnail
    };
  }
  
  return null;
}

export function ImageGallery({ images, videos = [], title = "Propiedad" }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const defaultImage = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop";
  
  // Build media items array: videos first, then images
  const mediaItems: MediaItem[] = [
    ...videos.map((url) => {
      const parsed = parseVideoUrl(url);
      return {
        type: "video" as const,
        url: parsed?.embedUrl || url,
        thumbnail: parsed?.thumbnail || "",
      };
    }),
    ...images.map((url) => ({
      type: "image" as const,
      url,
      thumbnail: url,
    })),
  ];
  
  // Fallback if no media
  const displayItems = mediaItems.length > 0 ? mediaItems : [{ type: "image" as const, url: defaultImage, thumbnail: defaultImage }];
  const currentItem = displayItems[currentIndex];
  const isCurrentVideo = currentItem.type === "video";

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) =>
      prev === 0 ? displayItems.length - 1 : prev - 1
    );
    resetZoom();
    setIsVideoPlaying(false);
  }, [displayItems.length, resetZoom]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) =>
      prev === displayItems.length - 1 ? 0 : prev + 1
    );
    resetZoom();
    setIsVideoPlaying(false);
  }, [displayItems.length, resetZoom]);

  const handleZoomIn = useCallback(() => {
    if (isCurrentVideo) return;
    setZoom((prev) => Math.min(prev + 0.5, 4));
  }, [isCurrentVideo]);

  const handleZoomOut = useCallback(() => {
    if (isCurrentVideo) return;
    setZoom((prev) => {
      const newZoom = Math.max(prev - 0.5, 1);
      if (newZoom === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  }, [isCurrentVideo]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen) return;
      
      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          goToPrevious();
          break;
        case "ArrowRight":
          e.preventDefault();
          goToNext();
          break;
        case "Escape":
          e.preventDefault();
          setIsFullscreen(false);
          resetZoom();
          setIsVideoPlaying(false);
          break;
        case "+":
        case "=":
          e.preventDefault();
          handleZoomIn();
          break;
        case "-":
          e.preventDefault();
          handleZoomOut();
          break;
        case "0":
          e.preventDefault();
          resetZoom();
          break;
        case " ":
          if (isCurrentVideo) {
            e.preventDefault();
            setIsVideoPlaying((prev) => !prev);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, goToPrevious, goToNext, handleZoomIn, handleZoomOut, resetZoom, isCurrentVideo]);

  // Mouse wheel zoom (only for images)
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!isFullscreen || isCurrentVideo) return;
    e.preventDefault();
    
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  }, [isFullscreen, isCurrentVideo, handleZoomIn, handleZoomOut]);

  // Drag to pan when zoomed (only for images)
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (zoom <= 1 || isCurrentVideo) return;
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [zoom, position, isCurrentVideo]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || zoom <= 1) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }, [isDragging, zoom, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Double click to zoom (only for images)
  const handleDoubleClick = useCallback(() => {
    if (isCurrentVideo) return;
    if (zoom === 1) {
      setZoom(2);
    } else {
      resetZoom();
    }
  }, [zoom, resetZoom, isCurrentVideo]);

  // Touch support for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (zoom <= 1 || e.touches.length !== 1 || isCurrentVideo) return;
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
  }, [zoom, position, isCurrentVideo]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || zoom <= 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  }, [isDragging, zoom, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Render video player
  const renderVideoPlayer = (url: string, inFullscreen: boolean) => {
    const parsed = parseVideoUrl(url);
    
    if (parsed?.type === "youtube" || parsed?.type === "vimeo") {
      return (
        <iframe
          src={isVideoPlaying || inFullscreen ? parsed.embedUrl : undefined}
          className={cn(
            "w-full h-full",
            inFullscreen ? "max-w-[90vw] max-h-[80vh] aspect-video" : ""
          )}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={`${title} - Video`}
        />
      );
    }
    
    // Direct video
    return (
      <video
        ref={videoRef}
        src={url}
        className={cn(
          "w-full h-full object-contain",
          inFullscreen ? "max-w-[90vw] max-h-[80vh]" : ""
        )}
        controls
        autoPlay={isVideoPlaying || inFullscreen}
        playsInline
      />
    );
  };

  // Get thumbnail for video
  const getVideoThumbnail = (item: MediaItem, index: number) => {
    if (item.thumbnail) return item.thumbnail;
    // Default video thumbnail placeholder
    return `https://placehold.co/160x90/1a1a2e/ffffff?text=Video+${index + 1}`;
  };

  return (
    <div className="space-y-4">
      {/* Main display */}
      <div
        className={cn(
          "relative aspect-[4/3] max-h-[450px] rounded-lg overflow-hidden bg-muted group",
          !isCurrentVideo && "cursor-pointer"
        )}
        onClick={() => !isCurrentVideo && setIsFullscreen(true)}
      >
        {isCurrentVideo ? (
          <div className="w-full h-full bg-black flex items-center justify-center">
            {isVideoPlaying ? (
              renderVideoPlayer(currentItem.url, false)
            ) : (
              <div 
                className="relative w-full h-full cursor-pointer"
                onClick={() => setIsVideoPlaying(true)}
              >
                {currentItem.thumbnail ? (
                  <img
                    src={currentItem.thumbnail}
                    alt={`${title} - Video thumbnail`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = defaultImage;
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                    <Video className="h-16 w-16 text-gray-500" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors">
                  <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                    <Play className="h-10 w-10 text-[#2E3376] ml-1" fill="currentColor" />
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <img
            src={currentItem.url}
            alt={`${title} - Imagen ${currentIndex + 1}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultImage;
            }}
          />
        )}

        {/* Navigation arrows */}
        {displayItems.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon"
              className="absolute left-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
              onClick={(e) => {
                e.stopPropagation();
                goToPrevious();
              }}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </>
        )}

        {/* Expand button (only for images) */}
        {!isCurrentVideo && (
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(true);
            }}
          >
            <Expand className="h-4 w-4" />
          </Button>
        )}

        {/* Media counter with type indicator */}
        <div className="absolute bottom-3 left-3 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium shadow-lg flex items-center gap-2 z-10">
          {isCurrentVideo && <Video className="h-3.5 w-3.5" />}
          {currentIndex + 1} / {displayItems.length}
        </div>

        {/* Click hint */}
        {!isCurrentVideo && (
          <div className="absolute bottom-3 right-3 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10">
            Click para ampliar
          </div>
        )}
      </div>

      {/* Thumbnails - Enhanced Gallery */}
      {displayItems.length > 1 && (
        <div className="relative">
          {/* Scroll buttons for many images */}
          {displayItems.length > 5 && (
            <>
              <Button
                variant="secondary"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full shadow-md opacity-80 hover:opacity-100"
                onClick={() => {
                  const container = document.getElementById('thumbnail-container');
                  if (container) container.scrollBy({ left: -200, behavior: 'smooth' });
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full shadow-md opacity-80 hover:opacity-100"
                onClick={() => {
                  const container = document.getElementById('thumbnail-container');
                  if (container) container.scrollBy({ left: 200, behavior: 'smooth' });
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}
          
          <div 
            id="thumbnail-container"
            className="flex gap-2 overflow-x-auto pb-2 px-1 scrollbar-hide scroll-smooth"
          >
            {displayItems.map((item, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  resetZoom();
                  setIsVideoPlaying(false);
                }}
                className={cn(
                  "shrink-0 rounded-lg overflow-hidden transition-all duration-200 relative border-2",
                  "w-24 h-20 md:w-28 md:h-24",
                  index === currentIndex 
                    ? "border-primary ring-2 ring-primary/30 scale-105" 
                    : "border-transparent hover:border-primary/50 opacity-70 hover:opacity-100"
                )}
              >
                <img
                  src={item.type === "video" ? getVideoThumbnail(item, index) : item.url}
                  alt={`${title} - Miniatura ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = defaultImage;
                  }}
                />
                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <Play className="h-6 w-6 text-white" fill="white" />
                  </div>
                )}
                {/* Active indicator dot */}
                {index === currentIndex && (
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rounded-full" />
                )}
              </button>
            ))}
          </div>
          
          {/* Image counter below thumbnails */}
          <div className="text-center text-sm text-muted-foreground mt-2">
            Imagen {currentIndex + 1} de {displayItems.length}
          </div>
        </div>
      )}

      {/* Fullscreen dialog with zoom (only for images) */}
      <Dialog open={isFullscreen} onOpenChange={(open) => {
        setIsFullscreen(open);
        if (!open) {
          resetZoom();
          setIsVideoPlaying(false);
        }
      }}>
        <DialogContent
          className="max-w-[100vw] max-h-[100vh] w-screen h-screen p-0 bg-black/95 border-none"
        >
          <DialogTitle className="sr-only">{title} - Galería de medios</DialogTitle>
          
          {/* Content container */}
          <div 
            ref={imageContainerRef}
            className={cn(
              "relative w-full h-full flex items-center justify-center overflow-hidden",
              !isCurrentVideo && zoom > 1 ? "cursor-grab" : !isCurrentVideo ? "cursor-zoom-in" : "",
              isDragging && "cursor-grabbing"
            )}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {isCurrentVideo ? (
              <div className="w-full h-full flex items-center justify-center p-8">
                {renderVideoPlayer(currentItem.url, true)}
              </div>
            ) : (
              <img
                src={currentItem.url}
                alt={`${title} - Imagen ${currentIndex + 1}`}
                className="max-w-full max-h-full object-contain transition-transform duration-200 select-none"
                style={{
                  transform: `scale(${zoom}) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
                }}
                draggable={false}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = defaultImage;
                }}
              />
            )}
          </div>

          {/* Top toolbar (only for images) */}
          {!isCurrentVideo && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-white text-sm font-medium min-w-[50px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={handleZoomIn}
                disabled={zoom >= 4}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="w-px h-4 bg-white/30 mx-1" />
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={resetZoom}
                disabled={zoom === 1}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white hover:bg-white/20 h-10 w-10"
            onClick={() => {
              setIsFullscreen(false);
              resetZoom();
              setIsVideoPlaying(false);
            }}
          >
            <X className="h-6 w-6" />
          </Button>

          {/* Navigation arrows */}
          {displayItems.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-14 w-14 rounded-full bg-black/30"
                onClick={goToPrevious}
              >
                <ChevronLeft className="h-8 w-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-14 w-14 rounded-full bg-black/30"
                onClick={goToNext}
              >
                <ChevronRight className="h-8 w-8" />
              </Button>
            </>
          )}

          {/* Bottom info bar */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
            {/* Thumbnails strip in fullscreen */}
            {displayItems.length > 1 && (
              <div className="flex gap-2 bg-black/60 backdrop-blur-sm rounded-lg p-2 max-w-[90vw] overflow-x-auto scrollbar-hide">
                {displayItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentIndex(index);
                      resetZoom();
                      setIsVideoPlaying(false);
                    }}
                    className={cn(
                      "shrink-0 w-16 h-12 rounded overflow-hidden border-2 transition-all duration-200 relative",
                      index === currentIndex 
                        ? "border-white opacity-100" 
                        : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <img
                      src={item.type === "video" ? getVideoThumbnail(item, index) : item.url}
                      alt={`Miniatura ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = defaultImage;
                      }}
                    />
                    {item.type === "video" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <Play className="h-4 w-4 text-white" fill="white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
            
            {/* Counter and keyboard hints */}
            <div className="flex items-center gap-4 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm">
              <span className="font-medium flex items-center gap-2">
                {isCurrentVideo && <Video className="h-3.5 w-3.5" />}
                {currentIndex + 1} / {displayItems.length}
              </span>
              <div className="hidden md:flex items-center gap-2 text-white/60 text-xs">
                <span>← → Navegar</span>
                {!isCurrentVideo && (
                  <>
                    <span>•</span>
                    <span>+/- Zoom</span>
                  </>
                )}
                <span>•</span>
                <span>Esc Cerrar</span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
