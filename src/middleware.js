import { NextResponse } from "next/server";

export const middleware = (req) => {
  return NextResponse.next();
};

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*"],
};
