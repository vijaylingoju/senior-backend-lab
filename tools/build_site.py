#!/usr/bin/env python3
"""Build the Senior Backend Lab website from the repository's Markdown.

Standard library only. Usage:  python tools/build_site.py [--out site] [--check]

Writes site/index.html, site/style.css, site/app.js (copied from tools/site/)
and site/content.js (all documents as window.CONTENT). The site works from
file:// and from any static host. --check only validates links and exits.
"""
import argparse
import html
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = "https://github.com/vijaylingoju/senior-backend-lab"
SOURCES = ["guides", "problems", "lld", "ai", "toys", "stories", "stories/incidents",
           "stories/innovations", "lab-kit", "solutions"]
SPECIAL = {
    "README.md": {"id": "about", "title": "About this lab", "track": "guides", "order": "11",
                  "summary": "What the lab is, how it differs from a list of problems, and how to use it."},
}
ROUTES = {"PROGRESS.md": "progress"}
WARNINGS = []


def warn(msg):
    WARNINGS.append(msg)


def esc(s):
    return html.escape(s, quote=False)


def attr(s):
    return html.escape(s, quote=True)


def slug(s):
    s = re.sub(r"<[^>]+>", "", s).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "section"


def split_list(v):
    return [x.strip() for x in v.split(",") if x.strip()]


# ---------------------------------------------------------------- loading

def read_doc(rel):
    text = open(os.path.join(ROOT, rel), encoding="utf-8").read().replace("\r\n", "\n")
    fm = {}
    body = text
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end > 0:
            for line in text[4:end].splitlines():
                k, _, v = line.partition(":")
                if k.strip():
                    fm[k.strip()] = v.strip()
            body = text[end + 5:]
    if rel in SPECIAL:
        fm = {**SPECIAL[rel], **fm}
    lines = body.split("\n")
    # Drop the first H1: the page shows the title from front matter.
    for i, line in enumerate(lines):
        if line.strip():
            if line.startswith("# "):
                fm.setdefault("title", line[2:].strip())
                lines = lines[i + 1:]
            break
    return fm, lines


def collect():
    files = ["README.md"]
    for d in SOURCES:
        p = os.path.join(ROOT, d)
        if os.path.isdir(p):
            for f in sorted(os.listdir(p)):
                if f.endswith(".md"):
                    files.append(f"{d}/{f}")
    docs = []
    for rel in files:
        fm, lines = read_doc(rel)
        if "id" not in fm:
            warn(f"{rel}: no front matter id, skipped")
            continue
        docs.append({"rel": rel, "fm": fm, "lines": lines})
    return docs


# ---------------------------------------------------------------- markdown

LIST_RE = re.compile(r"^( *)([-*+]|\d+[.)])( +)(.*)$")
FENCE_RE = re.compile(r"^( *)(```+|~~~+)\s*([\w+-]*)")
HTML_BLOCK_RE = re.compile(r"^\s*</?(details|summary|div|p|hr|br|table|figure|img)\b", re.I)
CODE_RE = re.compile(r"(`+)(.+?)\1")
LINK_RE = re.compile(r"\[((?:[^\[\]]|\[[^\]]*\])+)\]\(([^()\s]+(?:\([^)]*\))?[^()\s]*)\)")
URL_RE = re.compile(r"(?<![\w/\"'=])(https?://[^\s<>()\x00\x01]+[^\s<>().,;:!?'\"\x00\x01])")


def indent(line):
    return len(line) - len(line.lstrip(" "))


class Ctx:
    def __init__(self, doc, index):
        self.doc = doc
        self.index = index          # rel path -> doc id
        self.dir = os.path.dirname(doc["rel"])
        self.links = set()
        self.tasks = []
        self.headings = []
        self.heading_ids = set()


def resolve_href(href, ctx):
    if href.startswith(("http://", "https://", "mailto:")):
        return href, None, True
    path, _, frag = href.partition("#")
    if not path:
        return "#" + ctx.doc["fm"]["id"], ("h-" + slug(frag)) if frag else None, False
    target = os.path.normpath(os.path.join(ctx.dir, path)).replace("\\", "/")
    if target in ctx.index:
        tid = ctx.index[target]
        ctx.links.add(tid)
        return "#" + tid, ("h-" + slug(frag)) if frag else None, False
    if target in ROUTES:
        return "#" + ROUTES[target], None, False
    full = os.path.join(ROOT, target)
    if os.path.isdir(full):
        return f"{REPO}/tree/main/{target}", None, True
    if os.path.exists(full):
        return f"{REPO}/blob/main/{target}", None, True
    warn(f"{ctx.doc['rel']}: broken link {href}")
    return f"{REPO}/blob/main/{target}", None, True


def make_link(text_html, href, ctx):
    url, anchor, external = resolve_href(href, ctx)
    a = f' data-anchor="{attr(anchor)}"' if anchor else ""
    ext = ' target="_blank" rel="noopener"' if external else ""
    cls = ' class="ext"' if external else ""
    return f'<a href="{attr(url)}"{a}{ext}{cls}>{text_html}</a>'


def fmt(s):
    s = esc(s)
    s = re.sub(r"\*\*(?=\S)(.+?)(?<=\S)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![*\w])\*(?=\S)(.+?)(?<=\S)\*(?![*\w])", r"<em>\1</em>", s)
    return s


def inline(s, ctx):
    ph = []

    def keep(h):
        ph.append(h)
        return f"\x00{len(ph) - 1}\x01"

    s = s.replace("\\|", "|")
    s = CODE_RE.sub(lambda m: keep("<code>" + esc(m.group(2).strip() if m.group(2).strip() else m.group(2)) + "</code>"), s)
    s = re.sub(r"</?(?:br|kbd|sup|sub)\s*/?>", lambda m: keep(m.group(0)), s)
    s = LINK_RE.sub(lambda m: keep(make_link(fmt(m.group(1)), m.group(2), ctx)), s)
    s = URL_RE.sub(lambda m: keep(make_link(esc(m.group(1)), m.group(1), ctx)), s)
    s = fmt(s)
    for _ in range(6):
        if "\x00" not in s:
            break
        s = re.sub(r"\x00(\d+)\x01", lambda m: ph[int(m.group(1))], s)
    return s


def plain(s):
    s = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
    return re.sub(r"[*`]", "", s).strip()


def split_row(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|") and not line.endswith("\\|"):
        line = line[:-1]
    cells, cur, tick, i = [], "", False, 0
    while i < len(line):
        c = line[i]
        if c == "\\" and i + 1 < len(line) and line[i + 1] == "|":
            cur += "\\|"
            i += 2
            continue
        if c == "`":
            tick = not tick
        if c == "|" and not tick:
            cells.append(cur.strip())
            cur = ""
        else:
            cur += c
        i += 1
    cells.append(cur.strip())
    return cells


def is_table_start(lines, i):
    return (lines[i].lstrip().startswith("|") and i + 1 < len(lines)
            and re.match(r"^\s*\|?\s*:?-{2,}", lines[i + 1]) is not None)


def starts_block(lines, i):
    l = lines[i]
    s = l.lstrip()
    return (s.startswith("#") and re.match(r"^#{1,6} ", s) is not None) or FENCE_RE.match(l) is not None \
        or s.startswith(">") or is_table_start(lines, i) or HTML_BLOCK_RE.match(l) is not None \
        or (LIST_RE.match(l) is not None and indent(l) < 4) or re.match(r"^\s*(---|\*\*\*)\s*$", l) is not None


def parse_blocks(lines, ctx):
    out = []
    i = 0
    n = len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue
        m = FENCE_RE.match(line)
        if m:
            fence, lang, ind = m.group(2), m.group(3), len(m.group(1))
            i += 1
            code = []
            while i < n and not lines[i].strip().startswith(fence):
                code.append(lines[i][ind:] if indent(lines[i]) >= ind else lines[i].lstrip())
                i += 1
            i += 1
            label = f'<span class="lang">{esc(lang)}</span>' if lang else ""
            out.append(f'<div class="code">{label}<button class="copy" type="button">Copy</button>'
                       f'<pre><code>{esc(chr(10).join(code))}</code></pre></div>')
            continue
        hm = re.match(r"^(#{1,6}) +(.*?)\s*#*$", s)
        if hm:
            level = len(hm.group(1))
            text = hm.group(2)
            hid = "h-" + slug(plain(text))
            base, k = hid, 2
            while hid in ctx.heading_ids:
                hid = f"{base}-{k}"
                k += 1
            ctx.heading_ids.add(hid)
            if level == 2:
                ctx.headings.append({"id": hid, "text": plain(text)})
            out.append(f'<h{level} id="{hid}">{inline(text, ctx)}</h{level}>')
            i += 1
            continue
        if re.match(r"^(---|\*\*\*)$", s):
            out.append("<hr>")
            i += 1
            continue
        if HTML_BLOCK_RE.match(line):
            raw = re.sub(r"<summary>(.*?)</summary>",
                         lambda mm: f"<summary>{inline(mm.group(1), ctx)}</summary>", s)
            raw = raw.replace("<details>", '<details class="hint">')
            out.append(raw)
            i += 1
            continue
        if is_table_start(lines, i):
            head = split_row(lines[i])
            i += 2
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            cls = "stack" if len(head) >= 3 else ""
            th = "".join(f"<th>{inline(c, ctx)}</th>" for c in head)
            body = "".join("<tr>" + "".join(f"<td>{inline(c, ctx)}</td>" for c in r) + "</tr>" for r in rows)
            out.append(f'<div class="scroll tbl"><table class="{cls}"><thead><tr>{th}</tr></thead>'
                       f"<tbody>{body}</tbody></table></div>")
            continue
        if s.startswith(">"):
            quote = []
            while i < n and lines[i].strip().startswith(">"):
                quote.append(re.sub(r"^\s*> ?", "", lines[i]))
                i += 1
            out.append(f"<blockquote>{parse_blocks(quote, ctx)}</blockquote>")
            continue
        lm = LIST_RE.match(line)
        if lm:
            i = parse_list(lines, i, ctx, out)
            continue
        para = [s]
        i += 1
        while i < n and lines[i].strip() and not starts_block(lines, i):
            para.append(lines[i].strip())
            i += 1
        out.append(f"<p>{inline(' '.join(para), ctx)}</p>")
    return "\n".join(out)


def parse_list(lines, i, ctx, out):
    m = LIST_RE.match(lines[i])
    base = indent(lines[i])
    ordered = m.group(2)[0].isdigit()
    start = int(re.sub(r"\D", "", m.group(2))) if ordered else 1
    items = []
    n = len(lines)
    while i < n:
        m = LIST_RE.match(lines[i])
        if not m or indent(lines[i]) != base or m.group(2)[0].isdigit() != ordered:
            break
        cind = base + len(m.group(2)) + len(m.group(3))
        body = [m.group(4)]
        loose = False
        i += 1
        while i < n:
            l = lines[i]
            if not l.strip():
                j = i
                while j < n and not lines[j].strip():
                    j += 1
                if j < n and indent(lines[j]) >= cind:
                    body.extend([""] * (j - i))
                    loose = True
                    i = j
                    continue
                break
            if indent(l) >= cind or (indent(l) > base and LIST_RE.match(l)):
                body.append(l[min(indent(l), cind):])
                i += 1
                continue
            if indent(l) > base or (not starts_block(lines, i) and not LIST_RE.match(l)):
                body.append(l.strip())   # lazy continuation
                i += 1
                continue
            break
        items.append((body, loose))
        # a blank line between items makes the list loose; we keep items tight anyway
        if i < n and not lines[i].strip():
            j = i
            while j < n and not lines[j].strip():
                j += 1
            nm = LIST_RE.match(lines[j]) if j < n else None
            if nm and indent(lines[j]) == base and nm.group(2)[0].isdigit() == ordered:
                i = j
    parts = []
    for body, loose in items:
        first = body[0]
        task = re.match(r"^\[([ xX])\] +(.*)$", first)
        cls = ""
        prefix = ""
        if task:
            k = f"{ctx.doc['fm']['id']}:{len(ctx.tasks)}"
            label = task.group(2)
            bold = re.match(r"^\*\*(.+?)\*\*", label)
            ctx.tasks.append(plain(bold.group(1) if bold else label)[:90].rstrip(". "))
            first = label
            cls = ' class="task"'
            prefix = f'<input type="checkbox" data-k="{attr(k)}" aria-label="Done">'
        # split first paragraph from nested blocks
        rest_start = 1
        while rest_start < len(body) and body[rest_start].strip() and not LIST_RE.match(body[rest_start]) \
                and not FENCE_RE.match(body[rest_start]):
            first += " " + body[rest_start].strip()
            rest_start += 1
        rest = body[rest_start:]
        inner = inline(first, ctx)
        if task:
            inner = f"<label>{prefix}<span>{inner}</span></label>"
        if any(x.strip() for x in rest):
            inner += parse_blocks(rest, ctx)
        parts.append(f"<li{cls}>{inner}</li>")
    tag = "ol" if ordered else "ul"
    st = f' start="{start}"' if ordered and start != 1 else ""
    out.append(f"<{tag}{st}>{''.join(parts)}</{tag}>")
    return i


# ---------------------------------------------------------------- site data

TRACK_ORDER = ["guides", "problems", "lld", "ai", "toys", "stories"]


def code_of(rel, fm):
    base = os.path.basename(rel)
    m = re.match(r"^([a-z]+\d+)-", base)
    return m.group(1) if m else ""


def display_code(c):
    if not c:
        return ""
    m = re.match(r"^([a-z]+)(\d+)$", c)
    p, num = m.group(1), m.group(2)
    if p == "lld":
        return f"LLD-{int(num)}"
    if p == "ai":
        return f"AI-{int(num)}"
    return p.upper() + num


def build(out_dir):
    raw = collect()
    index = {d["rel"]: d["fm"]["id"] for d in raw}
    codes = {}
    for d in raw:
        c = code_of(d["rel"], d["fm"])
        if c:
            codes[c] = d["fm"]["id"]
    # short names from index READMEs: [P01 URL shortener](p01-url-shortener.md)
    short = {}
    for d in raw:
        if d["fm"].get("track") == "index":
            for line in d["lines"]:
                for m in re.finditer(r"\[((?:P|T|LLD-|AI-|I|N)\d+)\s+([^\]]+)\]\(([^)#]+)\)", line):
                    target = os.path.normpath(os.path.join(os.path.dirname(d["rel"]), m.group(3))).replace("\\", "/")
                    if target in index:
                        short.setdefault(index[target], m.group(2).strip())
    docs = []
    for d in raw:
        fm = d["fm"]
        ctx = Ctx(d, index)
        body = parse_blocks(d["lines"], ctx)
        words = len(re.sub(r"<[^>]+>", " ", body).split())
        code = code_of(d["rel"], fm)
        title = fm.get("title", fm["id"])
        name = short.get(fm["id"]) or (title.split(" · ", 1)[1] if " · " in title else title)
        explicit = []
        for key in ("builds", "stories", "toys"):
            for c in split_list(fm.get(key, "")):
                c = c.lower()
                if c in codes:
                    explicit.append(codes[c])
                else:
                    warn(f"{d['rel']}: unknown code {c} in {key}")
        meta = {k: v for k, v in fm.items() if k in ("level", "phase", "sessions", "days", "stack", "concepts", "year", "company", "kind", "order")}
        docs.append({
            "id": fm["id"], "path": d["rel"], "title": title, "name": name,
            "code": display_code(code), "track": fm.get("track", "guides"),
            "kind": fm.get("kind", ""), "summary": fm.get("summary", ""),
            "tags": [t.lower() for t in split_list(fm.get("tags", ""))],
            "meta": meta, "html": body, "minutes": max(1, round(words / 220)),
            "tasks": ctx.tasks, "toc": ctx.headings,
            "_explicit": explicit, "_links": sorted(ctx.links),
        })
    by_id = {d["id"]: d for d in docs}
    rel = {d["id"]: set() for d in docs}
    for d in docs:
        for t in set(d["_explicit"]) | set(d["_links"]):
            if t == d["id"] or t not in by_id:
                continue
            if by_id[t]["track"] == "index" or d["track"] == "index":
                continue
            rel[d["id"]].add(t)
            rel[t].add(d["id"])
    for d in docs:
        groups = {}
        for t in rel[d["id"]]:
            groups.setdefault(by_id[t]["track"], []).append(t)
        d["rel"] = {k: sorted(v) for k, v in groups.items()}
        d["builds"] = [t for t in d["_explicit"] if by_id[t]["track"] in ("problems", "toys", "ai", "lld")]
        del d["_explicit"], d["_links"]

    def sort_key(d):
        order = TRACK_ORDER.index(d["track"]) if d["track"] in TRACK_ORDER else 9
        kind = 0 if d["kind"] == "incident" else 1
        o = int(d["meta"].get("order", "50"))
        num = int(re.sub(r"\D", "", d["code"]) or 0)
        return (order, kind, o, num)
    docs.sort(key=sort_key)

    if WARNINGS:
        print("\n".join("warning: " + w for w in WARNINGS), file=sys.stderr)
    if out_dir is None:
        return docs
    os.makedirs(out_dir, exist_ok=True)
    src = os.path.join(ROOT, "tools", "site")
    for f in os.listdir(src):
        shutil.copy(os.path.join(src, f), os.path.join(out_dir, f))
    payload = {"repo": REPO, "docs": docs}
    js = "window.CONTENT=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n"
    with open(os.path.join(out_dir, "content.js"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(js)
    stories = sum(1 for d in docs if d["track"] == "stories")
    tasks = sum(len(d["tasks"]) for d in docs)
    print(f"built {len(docs)} pages ({stories} stories, {tasks} checklist items) into {out_dir}, "
          f"content.js {len(js) // 1024} KB, {len(WARNINGS)} warnings")
    return docs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "site"))
    ap.add_argument("--check", action="store_true", help="validate links only, write nothing")
    args = ap.parse_args()
    build(None if args.check else args.out)
    broken = [w for w in WARNINGS if "broken link" in w or "unknown code" in w]
    if broken:
        sys.exit(1)


if __name__ == "__main__":
    main()
