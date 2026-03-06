import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Fingerprint,
  Loader2,
  Shield,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMyProfile } from "../hooks/useQueries";
import { useRegisterUser } from "../hooks/useQueries";

export default function LoginPage() {
  const { login, identity, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const navigate = useNavigate();
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const registerUser = useRegisterUser();

  const [showRegister, setShowRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState({ name: "", email: "", phone: "" });

  // Once authenticated, check profile
  useEffect(() => {
    if (!identity) return;
    if (profileLoading) return;

    if (profile) {
      // Has profile — redirect
      navigate({ to: "/dashboard" });
    } else {
      // No profile — show register form
      setShowRegister(true);
    }
  }, [identity, profile, profileLoading, navigate]);

  const validate = () => {
    const newErrors = { name: "", email: "", phone: "" };
    let valid = true;

    if (!form.name.trim() || form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
      valid = false;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address";
      valid = false;
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, "").length < 7) {
      newErrors.phone = "Enter a valid phone number";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await registerUser.mutateAsync({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      toast.success("Account created successfully!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    }
  };

  const features = [
    { icon: <Shield className="w-4 h-4" />, text: "256-bit encryption" },
    {
      icon: <Fingerprint className="w-4 h-4" />,
      text: "Biometric auth via Internet Identity",
    },
    {
      icon: <CheckCircle2 className="w-4 h-4" />,
      text: "Zero-knowledge security",
    },
  ];

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background bg-grid flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid flex">
      {/* Left: Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center px-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full bg-gold/5 blur-3xl" />

        <motion.div
          className="relative z-10 max-w-sm"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="font-display font-bold text-2xl text-foreground">
                SecureBank
              </div>
              <div className="text-sm text-muted-foreground">
                Online Banking System
              </div>
            </div>
          </div>

          <h1 className="font-display font-bold text-4xl leading-tight text-foreground mb-4">
            Banking that moves at the speed of{" "}
            <span className="text-gold">trust.</span>
          </h1>

          <p className="text-muted-foreground text-base leading-relaxed mb-8">
            Secure, decentralized banking powered by the Internet Computer. Your
            assets protected by cryptographic security.
          </p>

          <div className="space-y-3">
            {features.map((f, i) => (
              <motion.div
                key={f.text}
                className="flex items-center gap-3 text-sm"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <div className="w-7 h-7 rounded-md bg-primary/15 border border-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                  {f.icon}
                </div>
                <span className="text-muted-foreground">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right: Auth panel */}
      <div className="flex-1 lg:flex-none lg:w-1/2 flex items-center justify-center px-6 py-12">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl">SecureBank</span>
          </div>

          {!identity && (
            <Card className="card-glow border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="font-display text-2xl">
                  Welcome back
                </CardTitle>
                <CardDescription>
                  Sign in with your Internet Identity to access your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 rounded-lg p-4 border border-border/50">
                  <div className="flex items-start gap-3">
                    <Fingerprint className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        Internet Identity
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Authenticate using your device's biometric security. No
                        passwords required.
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full h-12 font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={login}
                  disabled={isLoggingIn}
                  data-ocid="login.primary_button"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Fingerprint className="w-4 h-4 mr-2" />
                      Sign in with Internet Identity
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  New users will be prompted to create an account after
                  authentication.
                </p>
              </CardContent>
            </Card>
          )}

          {identity && profileLoading && (
            <Card className="card-glow border-border/50 bg-card/80 backdrop-blur-sm">
              <CardContent className="py-8 flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-muted-foreground text-sm">
                  Loading your profile...
                </p>
              </CardContent>
            </Card>
          )}

          {identity && showRegister && !profileLoading && (
            <Card className="card-glow border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                  <span className="text-sm text-success font-medium">
                    Authenticated
                  </span>
                </div>
                <CardTitle className="font-display text-2xl">
                  Create your account
                </CardTitle>
                <CardDescription>
                  Fill in your details to set up your banking profile
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-sm font-medium">
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      placeholder="Alexandra Chen"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className={`bg-input/50 border-border/60 ${errors.name ? "border-destructive" : ""}`}
                      data-ocid="register.name_input"
                    />
                    {errors.name && (
                      <div className="flex items-center gap-1 text-xs text-destructive">
                        <AlertCircle className="w-3 h-3" />
                        {errors.name}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm font-medium">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="alex@example.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className={`bg-input/50 border-border/60 ${errors.email ? "border-destructive" : ""}`}
                      data-ocid="register.email_input"
                    />
                    {errors.email && (
                      <div className="flex items-center gap-1 text-xs text-destructive">
                        <AlertCircle className="w-3 h-3" />
                        {errors.email}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-sm font-medium">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className={`bg-input/50 border-border/60 ${errors.phone ? "border-destructive" : ""}`}
                      data-ocid="register.phone_input"
                    />
                    {errors.phone && (
                      <div className="flex items-center gap-1 text-xs text-destructive">
                        <AlertCircle className="w-3 h-3" />
                        {errors.phone}
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 font-semibold bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
                    disabled={registerUser.isPending}
                    data-ocid="register.submit_button"
                  >
                    {registerUser.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
