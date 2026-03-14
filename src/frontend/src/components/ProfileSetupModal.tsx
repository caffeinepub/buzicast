import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveUserProfile } from "../hooks/useQueries";

interface ProfileSetupModalProps {
  open: boolean;
  onComplete: () => void;
}

export function ProfileSetupModal({
  open,
  onComplete,
}: ProfileSetupModalProps) {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const { mutateAsync, isPending } = useSaveUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !displayName.trim()) return;
    try {
      await mutateAsync({
        username: username.trim(),
        displayName: displayName.trim(),
      });
      toast.success("Profile created! Welcome to BuziCast.");
      onComplete();
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        data-ocid="profile_setup.dialog"
        className="sm:max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <DialogTitle className="font-display text-xl">
              Welcome to BuziCast!
            </DialogTitle>
          </div>
          <DialogDescription>
            Set up your channel profile to start creating and sharing videos.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              data-ocid="profile_setup.username_input"
              placeholder="yourhandle"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-muted/50"
              required
            />
            <p className="text-xs text-muted-foreground">
              Your unique identifier on BuziCast
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              data-ocid="profile_setup.displayname_input"
              placeholder="Your Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-muted/50"
              required
            />
            <p className="text-xs text-muted-foreground">
              How your name appears on your channel
            </p>
          </div>
          <Button
            data-ocid="profile_setup.submit_button"
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={isPending || !username.trim() || !displayName.trim()}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating
                Profile...
              </>
            ) : (
              "Create My Channel"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
