// NextAuth route handler
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    return Response.json({ message: "Auth route" });
}

export async function POST(request: NextRequest) {
    return Response.json({ message: "Auth route" });
}
