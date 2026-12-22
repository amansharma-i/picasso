import { NextRequest, NextResponse } from "next/server";
import { resolveActor } from "@/lib/auth-helper";
import { getStoryById } from "@/lib/db/stories-repository";
import { logAnalyticsEvent } from "@/lib/db/store";
import { slugify } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await resolveActor();
  const story = await getStoryById(id, actor?.userId ?? null);

  if (!story) {
    return NextResponse.json({ error: "Story not found." }, { status: 404 });
  }

  const byId = new Map(story.chapters.map((c) => [c.id, c]));
  const ordered =
    story.activePath.length > 0
      ? story.activePath.map((cid) => byId.get(cid)).filter((c): c is NonNullable<typeof c> => Boolean(c))
      : story.chapters;

  const lines: string[] = [
    `# ${story.title}`,
    "",
    `> *${story.tagline}*`,
    "",
    `**Genre:** ${story.genre}  `,
    `**Tone:** ${story.tone}  `,
    `**POV:** ${story.config.pov}  `,
    `**Author:** ${story.authorName}  `,
    `**Words:** ${story.totalWordCount.toLocaleString()}  `,
    story.tags.length ? `**Tags:** ${story.tags.map((t) => `#${t}`).join(" ")}` : "",
    "",
    "---",
    "",
  ];

  for (const ch of ordered) {
    lines.push(`## Chapter ${ch.chapterNumber}: ${ch.title}`);
    if (ch.branchLabel) {
      lines.push(`*Branch chosen: "${ch.branchLabel}"*`);
    }
    lines.push("");
    lines.push(ch.content);
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  lines.push("*Crafted with Picasso — AI Narrative & Story Studio*");

  if (actor) {
    await logAnalyticsEvent(actor.userId, "story_exported", {
      storyId: story.id,
      genre: story.genre,
      metadata: { format: "markdown", title: story.title },
    });
  }

  const filename = `${slugify(story.title) || "picasso-story"}.md`;
  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
