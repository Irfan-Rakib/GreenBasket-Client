export function GET() {
  return Response.json({ success: false, message: "Not found" }, { status: 404 });
}

export function POST() {
  return Response.json({ success: false, message: "Not found" }, { status: 404 });
}
