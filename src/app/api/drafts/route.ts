import { NextRequest, NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { deleteDraft, listDrafts, logAnalyticsEvent, upsertDraft } from "@/lib/db/store";
import { draftSnapshotSchema } from "@/lib/validation";

export async function GET() {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const drafts = await listDrafts(actor.userId);
  return NextResponse.json({ drafts });
}

export async function POST(req: NextRequest) {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = draftSnapshotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid draft payload." }, { status: 400 });
    }

    const draft = await upsertDraft(
      actor.userId,
      parsed.data.title,
      parsed.data.payload,
      parsed.data.id
    );

    await logAnalyticsEvent(actor.userId, "draft_saved", {
      metadata: { draftId: draft.id, title: draft.title },
    });

    return NextResponse.json({ draft });
  } catch (err) {
    console.error("[API POST /api/drafts]", err);
    return NextResponse.json({ error: "Failed to save draft." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Draft id required." }, { status: 400 });
  }

  const ok = await deleteDraft(actor.userId, id);
  return NextResponse.json({ ok });
}
