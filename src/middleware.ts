import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const isLogin = pathname.startsWith("/login");
  const isAuthApi = pathname.startsWith("/api/auth");

  if (isAuthApi) {
    return NextResponse.next();
  }

  if (!isLoggedIn && !isLogin) {
    const callbackUrl = `${pathname}${search}`;
    return NextResponse.redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (isLoggedIn && isLogin) {
    return NextResponse.redirect("/painel");
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo-vf.svg|.*\\.png$).*)"],
};
