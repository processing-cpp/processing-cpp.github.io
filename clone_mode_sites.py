#!/usr/bin/env python3
"""Clone the C++ site 1:1 into the Lua, Rust and Scheme site folders.

Same pages, same UI. Branding (name, colors, logo path, site URL) is swapped.
Example pages are made from each mode's own translations in
<site>/content/examples/<name>.<ext> (the code block is swapped, everything
else is the C++ page). A sketch with several files is a folder instead,
<site>/content/examples/<name>/, and its page gets a tab for each file.
Reference pages come from <site>/content/reference.yml the same way, and the
Errors section from <site>/content/errors.yml. A page with no translation is
left out. Files in <site>/content/assets/ (screenshots, say) go over the ones
copied from the C++ site's assets/.

Run from the root of processing-cpp.github.io:
    python3 clone_mode_sites.py            # all three
    python3 clone_mode_sites.py lua        # just one
Each target keeps its own .git folder; everything else is replaced.
"""
import re
import shutil
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent / "mode_sites"))
import pages as PAGES

AUTHOR = "llamasjc"
SRC_SITE = "https://processing-cpp.github.io"
MODES = {
    "cpp":    {"name": "C++",    "camel": "Cpp",    "ext": "cpp", "site": SRC_SITE,                               "color": "#e8b400", "dark": "#b8860b"},
    "lua":    {"name": "Lua",    "camel": "Lua",    "ext": "lua", "site": "https://processing-lua.github.io",    "color": "#2c6bd6", "dark": "#1d4a96"},
    "rust":   {"name": "Rust",   "camel": "Rust",   "ext": "rs",  "site": "https://processing-rust.github.io",   "color": "#ce422b", "dark": "#93301f"},
    "scheme": {"name": "Scheme", "camel": "Scheme", "ext": "scm", "site": "https://processing-scheme.github.io", "color": "#8a4fd1", "dark": "#5f3394"},
}

# Never copied into the clones.
SKIP_NAMES = {".git", "make_mode_sites.py", "clone_mode_sites.py", "retry.py", "CNAME", "mode_sites", "__pycache__"}
SKIP_GLOBS = ["regen*.py", "regen*.sh", "*.backup", "*.bak"]
# Dropped so the mode has no C++ docs or examples: every page in these
# folders except the index.
DROP_ITEM_PAGES = ["reference"]
TEXT_EXT = {".html", ".js", ".css", ".md", ".json", ".txt", ".yml", ".svg"}
ORDER = ["cpp", "rust", "lua", "scheme"]
START, END = "/*modes-start*/", "/*modes-end*/"
OLD_SWITCHER = "/* mode-switcher */"
OLD_LOGO = """      <a href="${SITE}" class="nav-logo">
        <img src="${prefix}assets/cpp-logo.png" alt="Processing for C++">
        <div class="nav-title">
          <span class="nav-title-top">Processing</span>
          <span class="nav-title-bottom">C++</span>
        </div>
      </a>"""
NAV_ANCHOR = "  const nav = document.getElementById('site-nav');"

# Copy that only makes sense for C++. Swapped before the generic rebrand.
HERO_OLD = ("C++ Mode takes that same idea further. You write sketches exactly the way you always have, "
            "but they compile to native C++ under the hood.")
ABOUT_HARD_OLD = ("Getting started with C++ is hard. Before you can draw anything on screen you need to set up "
                  "a build system, open a window, initialize OpenGL, and write a lot of setup code.")
ABOUT_STEPS_OLD = "structs, vectors, pointers, templates"
COPY = {
    "lua": {
        HERO_OLD: "Lua Mode brings that same idea to Lua. It is a small language that reads almost like "
                  "plain English, and your sketches run on the same native engine as Rust Mode.",
        ABOUT_HARD_OLD: "Lua is easy to learn, but drawing with it usually means picking a game framework, "
                        "wiring up a window, and learning its way of doing things before anything shows up.",
        ABOUT_STEPS_OLD: "tables, closures, metatables, coroutines",
    },
    "rust": {
        HERO_OLD: "Rust Mode brings that same idea to Rust. You get Rust's speed and safety, and your "
                  "sketches compile to native programs.",
        ABOUT_HARD_OLD: "Getting started with Rust is hard. Before you can draw anything you need to set up "
                        "Cargo, pick a graphics crate, fight the borrow checker, and write a lot of setup code.",
        ABOUT_STEPS_OLD: "structs, enums, ownership, traits",
    },
    "scheme": {
        HERO_OLD: "Scheme Mode brings that same idea to Scheme. You write sketches as plain s-expressions, "
                  "and they draw with libprocessing, on your graphics card.",
        ABOUT_HARD_OLD: "Scheme is a great first language, but it almost never comes with a way to draw. "
                        "Most courses stay in the terminal, and the fun part never shows up.",
        ABOUT_STEPS_OLD: "lists, recursion, lambdas, macros",
    },
}


def modes_block(current):
    rows = ",\n".join(
        f"    ['{k}', '{MODES[k]['name']}', '{MODES[k]['site']}', '{MODES[k]['color']}', '{MODES[k]['camel'].lower()}-logo.png']"
        for k in ORDER)
    return f"""{START}
  const MODES_CURRENT = '{current}';
  const MODES_LIST = [
{rows}
  ];
  const modeBar = '<div class="mode-bar">' + MODES_LIST.map(function (m) {{
    return '<a href="' + m[2] + '/" class="nav-logo mode-tab' + (m[0] === MODES_CURRENT ? ' current' : '') + '" style="--mc:' + m[3] + '">' +
      '<img src="' + m[2] + '/assets/' + m[4] + '" alt="Processing for ' + m[1] + '">' +
      '<div class="nav-title"><span class="nav-title-top">Processing</span>' +
      '<span class="nav-title-bottom" style="color:' + m[3] + '">' + m[1] + '</span></div></a>';
  }}).join('') + '</div>';
  if (!document.getElementById('mode-bar-style')) {{
    const ms = document.createElement('style');
    ms.id = 'mode-bar-style';
    ms.textContent =
      '.mode-bar{{display:flex;align-items:center;gap:1.25rem;margin-right:auto;min-width:0;}}' +
      '.mode-bar .nav-logo{{margin:0 !important;text-decoration:none;padding-bottom:3px;border-bottom:3px solid transparent;}}' +
      '.mode-bar .nav-logo.current{{border-bottom-color:var(--mc);}}' +
      '.mode-bar .nav-logo:hover{{border-bottom-color:var(--mc);}}' +
      '#site-nav .mode-bar .nav-logo .nav-title-top{{color:#003f6b !important;}}' +
      '#site-nav .mode-bar .nav-logo .nav-title-bottom{{color:var(--mc) !important;}}' +
      'body.dark-mode #site-nav .mode-bar .nav-logo .nav-title-top{{color:#cdd6f4 !important;}}' +
      '@media(max-width:1000px){{.mode-bar{{gap:.6rem;}}.mode-bar .nav-logo:not(.current) .nav-title{{display:none;}}}}' +
      '@media(max-width:600px){{#site-nav{{padding:0 .75rem !important;}}.mode-bar{{gap:.4rem;}}.mode-bar .nav-title{{display:none;}}' +
      '#site-nav .hamburger{{margin-left:0;padding:4px 6px;}}' +
      '#nav-dark-btn{{width:28px;padding:4px 0 4px 6px !important;letter-spacing:1em;text-align:left;overflow:hidden;white-space:nowrap;flex-shrink:0;}}' +
      '#search-wrap{{flex:1 1 0;min-width:0;margin-left:.5rem !important;}}#search-input{{width:100% !important;min-width:0;box-sizing:border-box;}}}}';
    document.head.appendChild(ms);
  }}
  {END}"""


def patch_source_nav(src):
    """Move the mode links from the sidebar into the top bar of the C++ nav.js."""
    nav = src / "assets" / "nav.js"
    text = nav.read_text()
    if START in text:
        new = fix_modes(text, "cpp")
        if new != text:
            nav.write_text(new)
            print("updated top bar in C++ assets/nav.js")
        return
    if OLD_SWITCHER in text:
        text = text[:text.index(OLD_SWITCHER)].rstrip() + "\n"
    if OLD_LOGO not in text or NAV_ANCHOR not in text:
        sys.exit("nav.js layout changed; top bar not patched")
    text = text.replace(OLD_LOGO, "      ${modeBar}")
    text = text.replace(NAV_ANCHOR, modes_block("cpp") + "\n\n" + NAV_ANCHOR)
    nav.write_text(text)
    print("patched C++ assets/nav.js")


def skip(path, root):
    rel = path.relative_to(root)
    if any(part in SKIP_NAMES for part in rel.parts):
        return True
    if any(path.match(g) for g in SKIP_GLOBS):
        return True
    if (len(rel.parts) == 2 and rel.parts[0] in DROP_ITEM_PAGES
            and rel.suffix == ".html" and rel.name != "index.html"):
        return True
    return False


def rebrand(text, m):
    reps = [
        (SRC_SITE, m["site"]),
        ("processing-cpp/processing-cpp.github.io", f"processing-{m['camel'].lower()}/processing-{m['camel'].lower()}.github.io"),
        ("CppMode", f"{m['camel']}Mode"),
        ("cppmode", f"{m['camel'].lower()}mode"),
        ("cpp-logo", f"{m['camel'].lower()}-logo"),
        ("sketch.cpp", f"sketch.{m['ext']}"),
        ("#e8b400", m["color"]), ("#E8B400", m["color"]),
        ("#b8860b", m["dark"]), ("#B8860B", m["dark"]),
    ]
    for a, b in reps:
        text = text.replace(a, b)
    # the language, not a variable that ends in C and goes up by one
    return re.sub(r"(?<!\w)C\+\+", lambda _: m["name"], text)


def write_reference(src, dst, ref, m):
    import importlib.util, yaml
    spec = importlib.util.spec_from_file_location("regen_reference", src / "regen_reference.py")
    rr = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(rr)
    repo = {"Lua": "LuaMode", "Rust": "RustMode"}.get(m["name"], m["camel"] + "Mode")

    def render_impl(entry):
        return "".join(rr.render_under_the_hood_block(f"{repo}/{label}", code) for label, code in entry.get("uth") or [])
    rr.render_impl = render_impl
    data = yaml.safe_load(ref.read_text())
    by = {e["slug"]: e for e in data["entries"]}
    out = dst / "reference"
    out.mkdir(exist_ok=True)
    pages = {"index.html": rr.render_index(data["sidebar"], by)}
    for e in data["entries"]:
        pages[e["slug"] + ".html"] = rr.render_page(e, data["sidebar"], by)
    for name, text in pages.items():
        (out / name).write_text(rebrand(text, m))
    write_search_index(data["entries"], dst)


def write_search_index(entries, dst):
    """What the search box looks through: the mode's own reference pages."""
    import html as _html, json
    index = []
    for e in entries:
        cat, _, subcat = e.get("cat_tag", "").partition(" / ")
        desc = " ".join(e.get("description", "").split())
        if len(desc) > 120:
            desc = desc[:120].rsplit(" ", 1)[0].rstrip(",;:. ") + "..."
        index.append({"slug": e["slug"], "name": e["name"], "cat": cat, "subcat": subcat,
                      "desc": _html.escape(desc, quote=False), "url": f"/reference/{e['slug']}.html"})
    (dst / "assets" / "search-index.json").write_text(json.dumps(index, ensure_ascii=False))


def write_errors(src, dst, data_file, m):
    """The Errors section, from the mode's own errors.yml."""
    import importlib.util, yaml
    spec = importlib.util.spec_from_file_location("regen_errors", src / "regen_errors.py")
    er = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(er)
    errors = sorted(yaml.safe_load(data_file.read_text()), key=lambda e: e["code"])
    out = dst / "error"
    out.mkdir(exist_ok=True)
    pages = {"index.html": er.render_index(errors)}
    for e in errors:
        pages[e["code"] + ".html"] = er.render_page(e, errors)
    for name, text in pages.items():
        (out / name).write_text(rebrand(text, m))


def read_files(folder, m):
    """A sketch's files as (name, code), in the order Processing joins its tabs:
    the main one (named like the folder) first, the others by name."""
    files = sorted(folder.glob("*." + m["ext"]), key=lambda p: p.name)
    main = [p for p in files if p.stem.lower().replace("_", "-") == folder.name]
    if len(main) != 1:
        sys.exit(f"{folder}: one file has to be named like the folder")
    return [(p.name, p.read_text()) for p in main + [p for p in files if p not in main]]


def swap_files(page, files, note=""):
    """The example page of a sketch with several files, holding the mode's files."""
    import html as _html
    tabs = "".join(
        f'<button type="button" class="file-tab" aria-pressed="{"false" if i else "true"}" onclick="showFile({i})">{name}</button>'
        for i, (name, _) in enumerate(files))
    panels = "\n    ".join(
        f'<div class="file-panel{"" if i else " active"}"><h2 class="file-name">{name}</h2>\n'
        f'    <div class="syntax-block">{_html.escape(code.rstrip() + chr(10), quote=False)}</div></div>'
        for i, (name, code) in enumerate(files))
    start = page.index('<div class="files">')
    end = page.index("<script>function updateFiles", start)
    return (page[:start] + note + f"""<div class="files">
    <div class="file-tabs">{tabs}<button type="button" class="file-expand" onclick="toggleAllFiles()">Expand all</button></div>
    {panels}
    """ + page[end:])


def swap_code(page, code):
    """The example page with its code block holding the mode's translation."""
    import html as _html
    # one file here, even if the C++ sketch has more
    page = re.sub(r'<div class="files">.*?<!-- /files -->', '<div class="syntax-block"></div>', page, flags=re.S)
    start = page.index('<div class="syntax-block">') + len('<div class="syntax-block">')
    end = page.index("</div>\n  </div>\n</div>", start)
    return page[:start] + _html.escape(code.rstrip("\n") + "\n", quote=False) + page[end:]


def fix_modes(text, key):
    a, b = text.index(START), text.index(END) + len(END)
    return text[:a] + modes_block(key) + text[b:]


def readme(key):
    m = MODES[key]
    lines = [f"# Processing {m['name']} Mode website", "",
             f"Source for [{m['site'].replace('https://', '')}]({m['site']}).", "",
             "The pages are generated by `clone_mode_sites.py` in the "
             "[C++ Mode site](https://github.com/processing-cpp/processing-cpp.github.io), so edits to them get "
             "overwritten the next time it runs. What belongs to this site is in `content/`:", "",
             f"- `content/examples/`: the examples in {m['name']}, one `.{m['ext']}` file each, or a folder for a sketch with several files",
             "- `content/reference.yml`: the reference",
             "- `content/errors.yml`: the Errors section",
             "- `content/assets/`: pictures that replace the C++ site's", "",
             f"{m['name']} Mode itself is at [{PAGES.REPO[key].replace('https://github.com/', '')}]({PAGES.REPO[key]}).", "",
             "Other modes:", ""]
    lines += [f"- [{mm['name']} Mode]({mm['site']})" for k, mm in MODES.items() if k != key]
    lines += ["", f"Maintained by [{AUTHOR}](https://github.com/{AUTHOR}).", ""]
    return "\n".join(lines)


def write_editor(key, src, dst):
    """The mode's web editor and the runtime that runs its sketches."""
    import json
    m, conf = MODES[key], PAGES.EDITOR[key]
    shutil.copy2(src / "mode_sites" / "web" / "pr-runtime.js", dst / "assets" / "pr-runtime.js")
    html = (src / "mode_sites" / "editor.html").read_text()
    for a, b in [("__NAME__", m["name"]), ("__KEY__", key), ("__COLOR__", m["color"]), ("__API__", conf["api"]),
                 ("__FILE__", conf["file"]), ("__INDENT__", str(conf["indent"])), ("__LOADING__", conf["loading"]),
                 ("__DEFAULT__", json.dumps(PAGES.FIRST[key]))]:
        html = html.replace(a, b)
    (dst / "editor").mkdir(exist_ok=True)
    (dst / "editor" / "index.html").write_text(html)


def own_hero(key, src, text):
    """The home page's sketch editor, with the mode's own logo sketch and compile server."""
    import json
    code = (src / "mode_sites" / "logos" / f"{key}_logo.{MODES[key]['ext']}").read_text().rstrip()
    for start, end, new in [
            ("const HERO_API", ";", f"const HERO_API='{PAGES.EDITOR[key]['api']}'"),
            ("const HERO_DEFAULT = ", "`;", "const HERO_DEFAULT = " + json.dumps(code, ensure_ascii=False).replace("</", "<\\/") + ";"),
            ("function heroLaunch", "document.getElementById('hero-run-btn').addEventListener",
             (src / "mode_sites" / "hero_run.js").read_text().replace("__KEY__", key) + "\n")]:
        a = text.index(start)
        b = text.index(end, a)
        text = text[:a] + new + text[b + (2 if end == "`;" else 0):]
    n = PAGES.EDITOR[key]["indent"]
    return (text.replace("indentUnit: 2, tabSize: 2,", f"indentUnit: {n}, tabSize: {n},")
                .replace("cm.replaceSelection('  ')", f"cm.replaceSelection('{' ' * n}')"))


def write_logo(key, src, dst):
    """The page that shows the mode's logo sketch, and the parts of the engine it needs."""
    m = MODES[key]
    html = (src / "mode_sites" / "logo_frame.html").read_text()
    for a, b in [("__NAME__", m["name"]), ("__KEY__", key), ("__EXT__", m["ext"])]:
        html = html.replace(a, b)
    (dst / "assets" / "logo_sketch.html").write_text(html)
    shutil.copy2(src / "mode_sites" / "logos" / f"{key}_logo.{m['ext']}", dst / "assets" / f"logo_sketch.{m['ext']}")
    if key == "scheme":
        for name in ("p5.min.js", "pweb.js", "scheme-web.js"):
            shutil.copy2(src / "mode_sites" / "web" / name, dst / "assets" / name)


def clone(key, src):
    m = MODES[key]
    dst = src.parent / f"processing-{key}.github.io"
    dst.mkdir(exist_ok=True)
    for child in dst.iterdir():
        if child.name in (".git", "content"):
            continue
        shutil.rmtree(child) if child.is_dir() else child.unlink()
    count = 0
    for path in sorted(src.rglob("*")):
        if path.is_dir() or skip(path, src):
            continue
        rel = path.relative_to(src)
        if any(rel.as_posix() == d or rel.as_posix().startswith(d + "/") for d in PAGES.DROP.get(key, [])):
            continue
        rel = Path(rebrand(str(rel), m))  # e.g. assets/cppmode-theme.css -> luamode-theme.css
        out = dst / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        if len(rel.parts) == 2 and rel.parts[0] == "examples" and rel.name != "index.html" and rel.suffix == ".html":
            code_file = dst / "content" / "examples" / (rel.stem + "." + m["ext"])
            files_dir = dst / "content" / "examples" / rel.stem
            if not code_file.exists() and not files_dir.is_dir():
                continue
        if path.suffix.lower() in TEXT_EXT:
            text = path.read_text(errors="surrogateescape")
            for old, new in PAGES.TEXT.get(key, []):
                text = text.replace(old, new)
            for old, new in COPY[key].items():
                text = text.replace(old, new)
            if key in PAGES.CONTENT and rel.as_posix() in PAGES.CONTENT[key]:
                a = text.index('<div class="content">')
                b = text.index("</div>\n<footer", a) if "</div>\n<footer" in text[a:] else text.index("<footer", a)
                text = text[:a] + PAGES.CONTENT[key][rel.as_posix()] + "\n" + text[b:]
            if key in PAGES.DROP and rel.as_posix() == "index.html":
                # the live sketch and its code are the mode's own
                if key not in PAGES.EDITOR:
                    text = re.sub(r'<a[^>]*href="[^"]*editor[^"]*"[^>]*>.*?</a>', "", text, flags=re.S)
                text = own_hero(key, src, text)
            if key in PAGES.DROP and rel.as_posix() == "assets/nav.js":
                if key not in PAGES.EDITOR:
                    text = text.replace("      ${link('editor', 'Editor')}\n", "")
                if not (dst / "content" / "errors.yml").exists():
                    text = re.sub(r"\s*<a href=\"\$\{prefix\}error/index.html\"[^\n]*Errors</a>", "", text)
            text = rebrand(text, m)
            if START in text:
                text = fix_modes(text, key)
            if len(rel.parts) == 2 and rel.parts[0] == "examples" and rel.name != "index.html":
                if files_dir.is_dir():
                    text = swap_files(text, read_files(files_dir, m), PAGES.FILES_NOTE.get(key, ""))
                else:
                    text = swap_code(text, code_file.read_text())
            out.write_text(text, errors="surrogateescape")
        else:
            shutil.copy2(path, out)
        count += 1
    # reference pages from the mode's own reference.yml
    ref = dst / "content" / "reference.yml"
    if ref.exists():
        write_reference(src, dst, ref, m)
    errors = dst / "content" / "errors.yml"
    if errors.exists():
        write_errors(src, dst, errors, m)
    own = dst / "content" / "assets"
    if own.is_dir():
        shutil.copytree(own, dst / "assets", dirs_exist_ok=True)
    # the code highlighter for the mode's own language
    hl = src / "mode_sites" / f"{key}mode.js"
    if hl.exists():
        shutil.copy2(hl, dst / "assets" / f"{key}mode.js")
        shutil.copy2(hl, dst / "assets" / f"cm-{key}mode.js")
    if key in PAGES.EDITOR:
        write_editor(key, src, dst)
        write_logo(key, src, dst)
    (dst / "README.md").write_text(readme(key))
    print(f"{key}: {count} files -> {dst}")


if __name__ == "__main__":
    src = Path.cwd()
    if not (src / "assets" / "nav.js").exists():
        sys.exit("Run this from the root of processing-cpp.github.io")
    patch_source_nav(src)
    for k in (sys.argv[1:] or ["lua", "rust", "scheme"]):
        clone(k, src)
