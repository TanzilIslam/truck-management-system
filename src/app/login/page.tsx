import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

import { LoginForm } from "./login-form";
import { TruckScene } from "./truck-scene";

export const metadata: Metadata = { title: "Log in" };

/** Colors the bar of the phone browser like the page. Same color as --primary. */
export const viewport: Viewport = { themeColor: "#CC2732" };

/**
 * The admin login from .env.local, to log in with one click with `pnpm dev`. Never in a
 * build, and not for other devices, because the dev server is open to the whole network.
 */
async function getDevLogin() {
  if (process.env.NODE_ENV !== "development") return undefined;
  const host = (await headers()).get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return undefined;
  return { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD };
}

export default async function LoginPage() {
  if (await getSession()) redirect("/trucks");

  return (
    // On phones the name, the form and the truck are below each other, with the form in the
    // middle. The truck gives up its space to the keyboard, and hides before it gets tiny.
    <main className="relative grid h-dvh grid-rows-[minmax(auto,1fr)_auto_minmax(0,1fr)] overflow-x-hidden overflow-y-auto bg-primary md:h-auto md:min-h-svh md:grid-cols-2 md:grid-rows-1">
      <Scenery />
      <div className="text-primary-foreground max-md:contents md:flex md:flex-col md:justify-between md:gap-6 md:p-12">
        <div className="relative space-y-1 text-primary-foreground select-none max-md:self-center max-md:px-6 max-md:pt-[calc(env(safe-area-inset-top)+1.5rem)] max-md:pb-5 max-md:text-center md:space-y-3">
          <p className="text-3xl font-bold tracking-tight md:text-5xl md:font-semibold">
            Samanta Transport
          </p>
          <p className="text-sm min-[360px]:text-base md:text-lg">
            Trucks, drivers and chalans in one place
          </p>
        </div>
        <div className="relative text-primary-foreground max-md:order-last max-md:mx-auto max-md:min-h-0 max-md:w-full max-md:max-w-md max-md:px-8 max-md:pt-8 max-md:pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <TruckScene className="w-full max-md:h-full max-md:overflow-visible max-md:[@media(max-height:500px)]:invisible md:max-w-xl" />
        </div>
      </div>

      {/* The labels need bg-card behind them. */}
      <div className="relative bg-card max-md:mx-auto max-md:w-[calc(100%-2.5rem)] max-md:max-w-md max-md:rounded-3xl max-md:p-6 max-md:shadow-xl max-md:duration-500 max-md:ease-out max-md:motion-safe:animate-in max-md:motion-safe:fade-in max-md:motion-safe:slide-in-from-bottom-8 md:flex md:flex-col md:items-center md:justify-center md:p-12">
        <div className="mx-auto w-full max-w-sm space-y-6 max-md:space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
            <p className="text-sm text-muted-foreground">Use your admin email and password.</p>
          </div>
          <LoginForm defaults={await getDevLogin()} />
        </div>
      </div>
    </main>
  );
}

/** The sun and the trees behind the truck. Phones only. */
function Scenery() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden md:hidden">
      <div className="absolute right-2 bottom-14 size-52 rounded-full bg-white/5" />
      <div className="absolute right-10 bottom-22 size-36 rounded-full bg-white/10" />
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-1/4 max-h-44 w-full fill-black/10"
      >
        <path d="M0 62c30-22 52-20 78-6 22-26 58-30 86-8 24-14 50-12 70 6 26-26 66-28 92-4 26-16 50-14 74 2v68H0z" />
        <path d="M0 88c44-16 84-14 126-2 48-18 98-16 142 0 46-14 90-14 132 0v34H0z" />
      </svg>
    </div>
  );
}
