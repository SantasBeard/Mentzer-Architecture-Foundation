import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Zap, TrendingUp, Shield, BarChart3, Dumbbell, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Mentzer HD Tracker — Heavy Duty Strength Training",
  description:
    "The only tracker built for Mike Mentzer's Heavy Duty methodology. Precision training, real results.",
};

const FEATURES = [
  {
    icon: Dumbbell,
    title: "Heavy Duty Logging",
    description:
      "Log sets with weight, reps, and RPE. Designed around the HIT principles of brief, infrequent, and intense training.",
  },
  {
    icon: TrendingUp,
    title: "Progressive Overload Tracking",
    description:
      "Visualize strength gains over time. Automatic PRs, volume trends, and overload recommendations.",
  },
  {
    icon: BarChart3,
    title: "Performance Analytics",
    description:
      "Deep analytics on your training frequency, volume, and recovery to optimize every session.",
  },
  {
    icon: Target,
    title: "Program Builder",
    description:
      "Build structured programs based on HD methodology. 3-day splits, consolidation routines, and more.",
  },
  {
    icon: Shield,
    title: "Recovery Intelligence",
    description:
      "Track recovery between sessions. Mentzer's training demands recovery — we help you respect it.",
  },
  {
    icon: Zap,
    title: "Instant Workout Start",
    description:
      "One tap to start a session. Quick-log familiar exercises. No friction between you and the iron.",
  },
] as const;

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      {/* Navigation */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">Mentzer HD</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground">
              Features
            </Link>
            <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground">
              Pricing
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get started</Button>
            </Link>
          </nav>
          {/* Mobile CTA */}
          <Link href="/register" className="md:hidden">
            <Button size="sm">Get started</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 pb-24 pt-32 text-center">
        {/* Ambient glow */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-1/3 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
        </div>

        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
          <Zap className="h-3 w-3" />
          Heavy Duty Method
        </div>

        {/* Headline */}
        <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
          Train like{" "}
          <span className="text-gradient">Mentzer.</span>
          <br />
          Track like a pro.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
          The only strength training platform engineered for Heavy Duty principles.
          Brief, intense, infrequent — and brutally effective.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg" className="gap-2 px-8">
              Start training free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="px-8">
              Sign in
            </Button>
          </Link>
        </div>

        {/* Social proof */}
        <p className="mt-8 text-xs text-muted-foreground">
          No credit card required · Free plan available
        </p>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border bg-card/30 px-6 py-24">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything you need to go heavy
            </h2>
            <p className="mt-4 text-muted-foreground">
              Built from the ground up for the Heavy Duty athlete.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-6 py-24">
        <div className="container mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-primary/10 p-12 text-center">
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/20 via-transparent to-transparent" />
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to train like a champion?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Join thousands of Heavy Duty athletes tracking their path to maximum muscular development.
            </p>
            <Link href="/register" className="mt-8 inline-block">
              <Button size="lg" className="gap-2 px-10">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-8">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-primary">
              <Zap className="h-3 w-3 text-white" />
            </div>
            <span className="font-semibold text-foreground">Mentzer HD Tracker</span>
          </div>
          <p>© {new Date().getFullYear()} Mentzer HD Tracker. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
