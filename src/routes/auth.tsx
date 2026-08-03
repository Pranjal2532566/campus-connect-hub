import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In or Register | Campus Lost & Found" },
      {
        name: "description",
        content:
          "Sign in with your college email to file reports, track claims and chat securely with finders.",
      },
      { property: "og:title", content: "Sign In or Register | Campus Lost & Found" },
      {
        property: "og:description",
        content: "Verified college accounts keep the lost and found portal trustworthy.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const notify = () =>
    toast("Accounts are not connected yet", {
      description: "Enable the backend to activate email verification and Google sign-in.",
    });

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="mb-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <GraduationCap className="size-6" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Use your college email so claims stay verified.
        </p>
      </div>

      <div className="glass rounded-3xl p-6">
        <Tabs defaultValue="login">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Sign in</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">College email</Label>
              <Input id="login-email" type="email" placeholder="you@campus.edu" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input id="login-password" type="password" placeholder="••••••••" />
            </div>
            <Button className="w-full" onClick={notify}>
              Sign in
            </Button>
            <button
              type="button"
              onClick={notify}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
            >
              Forgot password?
            </button>
          </TabsContent>

          <TabsContent value="register" className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reg-name">Full name</Label>
              <Input id="reg-name" placeholder="Aarav Sharma" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-email">College email</Label>
              <Input id="reg-email" type="email" placeholder="you@campus.edu" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-password">Password</Label>
              <Input id="reg-password" type="password" placeholder="At least 8 characters" />
            </div>
            <Button className="w-full" onClick={notify}>
              Create account
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="size-3.5" /> A verification link will be emailed to you.
            </p>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <Button variant="outline" className="mt-4 w-full" onClick={notify}>
          Continue with Google
        </Button>
      </div>
    </div>
  );
}