import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getApiUser, isAllowedApiOrigin } from "@/lib/api-auth";
import { guestLimitErrorFor } from "@/features/auth/guest-limit";
import { bookmarkService } from "@/features/bookmarks/container";
import { toActionResult } from "@/shared/lib/action-result";

export async function POST(request: Request) {
  if (!isAllowedApiOrigin(request)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const user = await getApiUser(request);
  if (!user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object") {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const limit = await toActionResult(() => guestLimitErrorFor(user));
  if (!limit.success) return NextResponse.json(limit, { status: 500 });
  if (limit.data) {
    return NextResponse.json({ success: false, error: limit.data }, { status: 403 });
  }

  const result = await toActionResult(() => bookmarkService.create(user.id, input));
  if (!result.success) {
    return NextResponse.json(result, { status: result.fieldErrors ? 400 : 500 });
  }
  revalidatePath("/");
  return NextResponse.json(result, { status: 201 });
}
