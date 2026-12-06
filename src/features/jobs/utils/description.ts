export type DescBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] };

const BULLET = /^([-*•–]|\d+[.)])\s+/;
const MD_HEADING = /^#{1,4}\s+/;
const HEADING_WORDS =
  /^(about( the)? (role|job|company|us)|(key )?responsibilities|requirements?|qualifications?|what you['’]ll (do|need)|what we offer|perks|benefits|eligibility|skills?( required)?|nice to have|who you are)\b/i;
const SHORT = 160;

const isHeading = (l: string) =>
  MD_HEADING.test(l) ||
  (l.endsWith(":") && l.length <= 80) ||
  (HEADING_WORDS.test(l) && l.length <= 60 && !/[.!?]$/.test(l));

/**
 * Turns the plain text the recruiter typed into scannable blocks.
 * Understands what the recruiter form's template writes, plus light markdown:
 *  - "## Heading" or a short "Responsibilities:" line      -> heading
 *  - "- item", "* item", "1. item"                          -> bullet list
 *  - 3+ short lines in a row (2+ right after a heading)    -> bullet list.
 *    Blank lines between them do NOT break the run: many recruiters put a
 *    blank line after every point, which is exactly the case that used to
 *    render as a wall of separate paragraphs.
 *  - everything else                                        -> paragraph
 */
export function parseDescription(text: string): DescBlock[] {
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim());
  const blocks: DescBlock[] = [];

  let run: string[] = [];
  let afterHeading = false;

  const pushList = (items: string[]) => {
    const last = blocks[blocks.length - 1];
    if (last?.type === "ul") last.items.push(...items);
    else blocks.push({ type: "ul", items });
  };

  const flushRun = () => {
    if (run.length === 0) return;
    const min = afterHeading ? 2 : 3;
    let seg: string[] = [];
    const flushSeg = () => {
      if (seg.length >= min) pushList(seg);
      else seg.forEach((t) => blocks.push({ type: "p", text: t }));
      seg = [];
    };
    for (const l of run) {
      if (l.length <= SHORT) seg.push(l);
      else {
        flushSeg();
        blocks.push({ type: "p", text: l });
      }
    }
    flushSeg();
    run = [];
    afterHeading = false;
  };

  for (const line of lines) {
    if (!line) continue; // blank lines never end a run

    const bullet = line.match(BULLET);
    if (bullet) {
      flushRun();
      pushList([line.replace(BULLET, "")]);
    } else if (isHeading(line)) {
      flushRun();
      blocks.push({
        type: "h",
        text: line.replace(MD_HEADING, "").replace(/:$/, ""),
      });
      afterHeading = true;
    } else {
      run.push(line);
    }
  }
  flushRun();
  return blocks;
}
