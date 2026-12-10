"""Turn a claude.ai data export into one Markdown transcript per conversation.

Usage (laptop, from the EntAI folder):
    python tools/archive/import_export.py <unzipped export folder> <output folder>

The output folder must be OUTSIDE any git repo (it holds your chats word for word).
Files are grouped by month: <output>/<YYYY-MM>/<YYYY-MM-DD>_<title>_<id8>.md, plus INDEX.md.
The export does not say which project a chat belonged to, so Plato sorts them by content.
Running it again overwrites the same files; nothing else is touched.
"""
import json, os, re, sys

def text_of(msg):
    parts = []
    for block in msg.get("content") or []:
        kind = block.get("type")
        if kind == "text" and block.get("text"):
            parts.append(block["text"])
        elif kind == "tool_use":
            parts.append(f"[tool: {block.get('name', '?')}]")
    if not parts and msg.get("text"):
        parts.append(msg["text"])
    for f in (msg.get("attachments") or []) + (msg.get("files") or []):
        name = f.get("file_name") or f.get("name")
        if name:
            parts.append(f"[file: {name}]")
    return "\n\n".join(parts).strip()

def slug(s):
    s = re.sub(r"[^A-Za-z0-9]+", "-", s or "untitled").strip("-").lower()
    return s[:50] or "untitled"

def main(src, out):
    path = os.path.join(src, "conversations.json")
    with open(path, encoding="utf-8") as fh:
        convs = json.load(fh)
    index = []
    for c in convs:
        msgs = [m for m in c.get("chat_messages") or [] if text_of(m)]
        if not msgs:
            continue
        start = (c.get("created_at") or "0000-00-00")[:10]
        title = c.get("name") or "Untitled"
        cid = (c.get("uuid") or "nouuid")[:8]
        folder = os.path.join(out, start[:7])
        os.makedirs(folder, exist_ok=True)
        fname = f"{start}_{slug(title)}_{cid}.md"
        lines = [f"# {title}", "", f"- id: {c.get('uuid', '')}", f"- started: {c.get('created_at', '')}",
                 f"- last update: {c.get('updated_at', '')}", f"- messages: {len(msgs)}"]
        if c.get("summary"):
            lines += ["", "> " + c["summary"].replace("\n", "\n> ")]
        for m in msgs:
            who = "Burhan" if m.get("sender") == "human" else "Claude"
            lines += ["", f"## {who} · {(m.get('created_at') or '')[:16].replace('T', ' ')} UTC", "", text_of(m)]
        with open(os.path.join(folder, fname), "w", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")
        index.append((c.get("updated_at") or start, start[:7], fname, title, len(msgs)))
    index.sort(reverse=True)
    with open(os.path.join(out, "INDEX.md"), "w", encoding="utf-8") as fh:
        fh.write("# Claude chats (newest first)\n\n")
        for upd, month, fname, title, n in index:
            fh.write(f"- {upd[:10]} · [{title}]({month}/{fname}) · {n} messages\n")
    print(f"{len(index)} conversations written to {out}")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
