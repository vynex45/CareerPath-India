import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useFreeAccessCampaign } from "@/lib/campaign/campaign";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationsBell } from "./NotificationsBell";
import { NavbarPersonalizeControls } from "./PersonalizeControls";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  Menu,
  ShieldCheck,
  ChevronDown,
  Brain,
  Briefcase,
  BellRing,
  Award,
  Users,
  MessageSquare,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Sparkles,
  BookOpen,
  Crown,
} from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AuthFlipCard } from "./AuthFlipCard";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: isAdmin = false } = useQuery({
    queryKey: ["admin-role", user?.id],
    enabled: !!user,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      if (!user) return false;
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) return false;
      return !!data;
    },
  });

  const [authOpen, setAuthOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryLinks = [
    { to: "/assessment", label: t("nav.assessment"), icon: <Brain className="size-4 text-primary" /> },
    { to: "/careers", label: t("nav.careers"), icon: <Briefcase className="size-4" /> },
    { to: "/colleges", label: t("nav.colleges"), icon: <GraduationCap className="size-4" /> },
    { to: "/exams", label: t("nav.exams"), icon: <BellRing className="size-4" /> },
    { to: "/scholarships", label: t("nav.scholarships"), icon: <Award className="size-4" /> },
    ...(!isFreeCampaignActive
      ? [{ to: "/pricing", label: "Pricing", icon: <Crown className="size-4 text-[#FF8317]" /> }]
      : []),
  ];

  const secondaryLinks = [
    { to: "/deadlines", label: t("nav.deadlines"), icon: <BellRing className="size-4 text-[#FF8317]" /> },
    { to: "/govt-jobs", label: t("nav.govtJobs"), icon: <ShieldCheck className="size-4" /> },
    { to: "/mentors", label: t("nav.mentors"), icon: <Users className="size-4" /> },
    { to: "/community", label: t("nav.community"), icon: <MessageSquare className="size-4" /> },
    { to: "/assessment-hub", label: t("nav.quizzes"), icon: <HelpCircle className="size-4" /> },
  ];

  const allNavLinks = [...primaryLinks, ...secondaryLinks];

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setMobileMenuOpen(false);
    navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-[60px] w-full max-w-screen-2xl items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2 group min-w-0">
          <span className="grid size-7.5 sm:size-8.5 place-items-center rounded-xl gradient-hero text-white shadow-glow transition-transform group-hover:scale-105 shrink-0">
            <GraduationCap className="size-4 sm:size-4.5" />
          </span>
          <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-foreground whitespace-nowrap">
            CareerPath <span className="text-primary">India</span>
          </span>
        </Link>

        {/* Wide Desktop Navigation (2XL+ screens: Full row) */}
        <nav className="hidden 2xl:flex items-center gap-0.5 min-w-0" aria-label="Main navigation">
          {allNavLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{
                className:
                  "whitespace-nowrap rounded-lg bg-muted px-2.5 py-1.5 text-[13px] font-semibold text-foreground",
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Laptop & Standard Desktop Navigation (LG to 2XL: Primary links + "More" dropdown) */}
        <nav className="hidden lg:flex 2xl:hidden items-center gap-0.5 min-w-0" aria-label="Laptop navigation">
          {primaryLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="whitespace-nowrap rounded-lg px-2 xl:px-2.5 py-1.5 text-xs xl:text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{
                className:
                  "whitespace-nowrap rounded-lg bg-muted px-2 xl:px-2.5 py-1.5 text-xs xl:text-[13px] font-semibold text-foreground",
              }}
            >
              {l.label}
            </Link>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 xl:px-2.5 py-1.5 text-xs xl:text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {t("nav.more")} <ChevronDown className="size-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {secondaryLinks.map((l) => (
                <DropdownMenuItem asChild key={l.to}>
                  <Link to={l.to} className="flex items-center gap-2 text-xs">
                    {l.icon}
                    <span>{l.label}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Right Action Toolbar */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <NavbarPersonalizeControls />

          {/* Quick utility controls (hidden on small mobile, visible in drawer) */}
          <div className="hidden sm:flex items-center gap-0.5">
            <LanguageSwitcher />
            <ThemeToggle />
            <NotificationsBell />
          </div>

          {/* User authenticated vs guest actions */}
          {user ? (
            <div className="hidden md:flex items-center gap-1">
              <Button asChild variant="ghost" size="sm" className="h-8 px-2.5 text-xs font-medium">
                <Link to="/dashboard">
                  <LayoutDashboard className="size-3.5 mr-1 text-primary" />
                  <span>{t("nav.dashboard")}</span>
                </Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 rounded-full px-2 text-xs"
                    aria-label="Account menu"
                  >
                    <span className="grid size-5 place-items-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                      {(user.email?.[0] ?? "U").toUpperCase()}
                    </span>
                    {isAdmin && (
                      <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                    )}
                    <ChevronDown className="size-3 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {isAdmin ? "Admin Account" : "Student Account"}
                    </div>
                    <div className="truncate text-xs font-medium text-foreground mt-0.5">
                      {user.email}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="flex items-center gap-2 text-xs">
                      <LayoutDashboard className="size-3.5 text-primary" />
                      <span>{t("nav.dashboard")}</span>
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="flex items-center gap-2 text-xs">
                        <ShieldCheck className="size-3.5 text-primary" />
                        <span>Admin Workspace</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link to="/alert-preferences" className="flex items-center gap-2 text-xs">
                      <BellRing className="size-3.5" />
                      <span>Alert Preferences</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="flex items-center gap-2 text-xs text-destructive focus:text-destructive cursor-pointer"
                  >
                    <LogOut className="size-3.5" />
                    <span>{t("nav.signout")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Dialog
              open={authOpen}
              onOpenChange={(open) => {
                if (!open && authBusy) return;
                setAuthOpen(open);
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 px-2.5 sm:px-3 text-[11px] sm:text-xs font-medium shadow-glow whitespace-nowrap">
                  {t("nav.signup")}
                </Button>
              </DialogTrigger>
              <DialogContent
                className="career-auth-dialog-scroll w-[calc(100%-1.5rem)] max-h-[calc(100dvh-1.5rem)] max-w-[500px] gap-0 overflow-y-auto border-border/60 bg-card p-5 sm:p-7 shadow-soft rounded-2xl sm:rounded-3xl"
                overlayClassName="bg-foreground/35 backdrop-blur-sm"
                aria-describedby="career-auth-description"
                onEscapeKeyDown={(event) => {
                  if (authBusy) event.preventDefault();
                }}
                onInteractOutside={(event) => {
                  if (authBusy) event.preventDefault();
                }}
              >
                <DialogTitle className="sr-only">
                  CareerPath India account access
                </DialogTitle>
                <DialogDescription
                  id="career-auth-description"
                  className="sr-only"
                >
                  Sign in or create a CareerPath India account.
                </DialogDescription>
                <AuthFlipCard
                  initialMode="signin"
                  onClose={() => setAuthOpen(false)}
                  onBusyChange={setAuthBusy}
                />
              </DialogContent>
            </Dialog>
          )}

          {/* Mobile / Tablet Hamburger Button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden size-8 min-w-[32px] min-h-[32px] rounded-lg"
                aria-label="Open mobile navigation"
              >
                <Menu className="size-4" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(90vw,22rem)] overflow-y-auto p-5"
            >
              <SheetHeader className="mb-4 pr-6 text-left">
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-lg gradient-hero text-white">
                    <GraduationCap className="size-4" />
                  </span>
                  <SheetTitle className="font-display text-base font-bold text-foreground">
                    CareerPath India
                  </SheetTitle>
                </div>
                <SheetDescription className="text-xs text-muted-foreground mt-0.5">
                  Guidance & learning for Indian students.
                </SheetDescription>
              </SheetHeader>

              {/* User Account Card in Mobile Menu */}
              {user ? (
                <div className="mb-4 rounded-xl border border-border/70 bg-muted/30 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Signed in
                  </div>
                  <div className="text-xs font-medium text-foreground truncate mt-0.5">
                    {user.email}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <SheetClose asChild>
                      <Button asChild size="sm" variant="default" className="h-7 text-xs flex-1">
                        <Link to="/dashboard">Dashboard</Link>
                      </Button>
                    </SheetClose>
                    {isAdmin && (
                      <SheetClose asChild>
                        <Button asChild size="sm" variant="outline" className="h-7 text-xs">
                          <Link to="/admin">Admin</Link>
                        </Button>
                      </SheetClose>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mb-4 rounded-xl border border-primary/25 bg-primary/5 p-3">
                  <div className="text-xs font-semibold text-foreground">
                    Get Free Career Guidance
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Create an account to save careers, roadmaps, and exams.
                  </p>
                  <Button
                    size="sm"
                    className="w-full mt-2.5 h-8 text-xs font-medium shadow-sm"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthOpen(true);
                    }}
                  >
                    <Sparkles className="size-3.5 mr-1" />
                    Sign In / Register
                  </Button>
                </div>
              )}

              {/* Navigation Links with Icons */}
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {allNavLinks.map((l) => (
                  <SheetClose asChild key={l.to}>
                    <Link
                      to={l.to}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      activeProps={{
                        className:
                          "flex items-center gap-2.5 rounded-xl bg-muted px-3 py-2 text-xs sm:text-sm font-semibold text-foreground",
                      }}
                    >
                      {l.icon}
                      <span>{l.label}</span>
                    </Link>
                  </SheetClose>
                ))}
              </nav>

              {/* Utilities Bar in Mobile Menu */}
              <div className="mt-5 border-t border-border/60 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Language</span>
                  <LanguageSwitcher />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Appearance</span>
                  <ThemeToggle />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Alerts</span>
                  <NotificationsBell />
                </div>
              </div>

              {/* Sign out button on mobile */}
              {user && (
                <div className="mt-4 border-t border-border/60 pt-4">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 transition"
                  >
                    <LogOut className="size-3.5" />
                    <span>{t("nav.signout")}</span>
                  </button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
