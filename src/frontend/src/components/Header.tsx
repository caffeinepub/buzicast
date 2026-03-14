import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronDown,
  Clapperboard,
  LogIn,
  LogOut,
  Search,
  Upload,
  User,
} from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCallerUserProfile } from "../hooks/useQueries";
import { VerifiedBadge } from "./VerifiedBadge";

export function Header() {
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: profile } = useCallerUserProfile();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/", search: { q: searchValue.trim() || undefined } });
  };

  const handleCreatorStudio = () => {
    if (!isAuthenticated) {
      login();
    } else {
      navigate({ to: "/creator-studio" });
    }
  };

  const principalStr = identity?.getPrincipal().toString();
  const initials = profile?.displayName
    ? profile.displayName.slice(0, 2).toUpperCase()
    : "BC";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-16 items-center gap-4 px-4 md:px-6">
        {/* Logo */}
        <Link to="/" search={{ q: undefined }} className="flex-shrink-0">
          <img
            src="/assets/generated/buzicast-logo.dim_240x60.png"
            alt="BuziCast"
            className="h-8 w-auto"
          />
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex flex-1 max-w-xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              data-ocid="nav.search_input"
              type="search"
              placeholder="Search videos..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="pl-10 bg-muted/50 border-border focus:border-primary focus:ring-primary"
            />
          </div>
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            className="ml-1 text-muted-foreground hover:text-foreground"
          >
            <Search className="h-4 w-4" />
          </Button>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Creator Studio button */}
          <Button
            data-ocid="nav.creator_studio_button"
            variant="ghost"
            size="sm"
            onClick={handleCreatorStudio}
            className="hidden sm:flex items-center gap-2 text-muted-foreground hover:text-primary"
          >
            <Clapperboard className="h-4 w-4" />
            <span>Creator Studio</span>
          </Button>

          {isAuthenticated ? (
            <>
              <Button
                data-ocid="nav.upload_button"
                asChild
                variant="ghost"
                size="sm"
                className="hidden sm:flex items-center gap-2 text-muted-foreground hover:text-primary"
              >
                <Link to="/upload">
                  <Upload className="h-4 w-4" />
                  <span>Upload</span>
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    data-ocid="nav.user_dropdown_menu"
                    className="flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="h-8 w-8 border border-primary/50">
                      <AvatarFallback className="bg-primary/20 text-primary text-xs font-display">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    {profile?.isVerified && <VerifiedBadge />}
                    <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {principalStr && (
                    <DropdownMenuItem asChild>
                      <Link
                        to="/channel/$userId"
                        params={{ userId: principalStr }}
                      >
                        <User className="h-4 w-4 mr-2" />
                        My Channel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link to="/upload">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Video
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/creator-studio">
                      <Clapperboard className="h-4 w-4 mr-2" />
                      Creator Studio
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={clear}
                    className="text-destructive"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              data-ocid="nav.signin_button"
              onClick={login}
              disabled={loginStatus === "logging-in"}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <LogIn className="h-4 w-4 mr-2" />
              {loginStatus === "logging-in" ? "Signing in..." : "Sign In"}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
