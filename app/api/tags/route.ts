import { NextResponse } from "next/server";
import { getApiUser, isAllowedApiOrigin } from "@/lib/api-auth";
import { tagQueryService } from "@/features/tags/container";
import { toActionResult } from "@/shared/lib/action-result";

export async function GET(request: Request) {
  if (!isAllowedApiOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const user = await getApiUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await toActionResult(() => tagQueryService.list(user.id, false));
  if (!result.success) return NextResponse.json(result, { status: 500 });
  return NextResponse.json(result.data.map(({ name }) => ({ name })));
}
