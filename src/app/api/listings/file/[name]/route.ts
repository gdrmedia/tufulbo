import { serveUpload } from "@/lib/clips/serve";

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return serveUpload(req, "listings", name);
}
