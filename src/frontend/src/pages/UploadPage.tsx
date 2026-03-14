import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle, Film, Loader2, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useUploadVideo } from "../hooks/useQueries";

export function UploadPage() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const { mutateAsync, isPending, isSuccess } = useUploadVideo();

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type.startsWith("video/")) {
      setFile(dropped);
    } else {
      toast.error("Please drop a video file");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) {
      toast.error("Please sign in first");
      return;
    }
    if (!file) {
      toast.error("Please select a video file");
      return;
    }
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    try {
      const video = await mutateAsync({
        title: title.trim(),
        description: description.trim(),
        file,
        onProgress: setProgress,
      });
      toast.success("Video uploaded successfully!");
      navigate({ to: "/watch/$videoId", params: { videoId: video.id } });
    } catch {
      toast.error("Upload failed. Please try again.");
      setProgress(0);
    }
  };

  if (!identity) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <h2 className="font-display text-2xl font-bold mb-2">
            Sign in to Upload
          </h2>
          <p className="text-muted-foreground mb-6">
            Create an account to start sharing your videos with the world.
          </p>
          <Button
            onClick={login}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Sign In with Internet Identity
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 md:px-6 py-8">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="font-display text-2xl md:text-3xl font-bold mb-1">
            Upload Video
          </h1>
          <p className="text-muted-foreground mb-8">
            Share your content with the BuziCast community
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Drop zone — using label for semantic file input activation */}
            <label
              data-ocid="upload.dropzone"
              htmlFor="video-file-input"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all block ${
                dragOver
                  ? "border-primary bg-primary/10"
                  : file
                    ? "border-primary/50 bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/30"
              }`}
            >
              <input
                id="video-file-input"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {file ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Film className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-sm truncate max-w-xs">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(1)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setFile(null);
                    }}
                    className="w-8 h-8 rounded-full hover:bg-destructive/20 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="font-display font-semibold">
                    Drop your video here
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse files
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    MP4, WebM, MOV up to 500MB
                  </p>
                </div>
              )}
            </label>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                data-ocid="upload.title_input"
                placeholder="Give your video a great title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-muted/50"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                data-ocid="upload.description_input"
                placeholder="Tell viewers about your video..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-muted/50 min-h-32 resize-none"
                rows={5}
              />
            </div>

            {/* Progress */}
            {isPending && (
              <div data-ocid="upload.loading_state" className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Uploading...</span>
                  <span className="text-primary font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            {isSuccess && (
              <div className="flex items-center gap-2 text-sm text-green-400">
                <CheckCircle className="h-4 w-4" />
                Upload complete!
              </div>
            )}

            <Button
              data-ocid="upload.submit_button"
              type="submit"
              disabled={isPending || !file || !title.trim()}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" /> Publish Video
                </>
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
