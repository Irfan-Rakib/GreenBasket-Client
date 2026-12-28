import { NextResponse } from "next/server";

export function proxy(request) {
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
  const isProtectedPayment = request.nextUrl.pathname.startsWith("/payment/");
  const isProductDetail = request.nextUrl.pathname.startsWith("/product/") ||
    request.nextUrl.pathname.startsWith("/listing/");
  const isProtectedCart = request.nextUrl.pathname === "/cart" ||
    request.nextUrl.pathname.startsWith("/checkout");
  const token = request.cookies.get("token")?.value;

  if ((isDashboard || isProtectedPayment || isProductDetail || isProtectedCart) && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*", "/listing/:path*", "/product/:path*", "/cart", "/checkout", "/checkout/:path*", "/order-placed"],
};
