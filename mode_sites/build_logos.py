#!/usr/bin/env python3
"""Build every site's logo from one sketch, mode_sites/logos/Mode_Logos.pde.

For each mode this makes
  assets/logo_sketch.html/.js/.wasm   the sketch showing that logo, for the home page
  assets/<mode>-logo.png              the picture in the top bar, saved by the sketch itself
The C++ ones go in this repository. The others go in ../processing-<mode>.github.io/
content/assets/, which clone_mode_sites.py copies over the site's assets/. The code in the
C++ home page's editor is updated too.

Needs C++ Mode's source folder, em++ (emsdk 4.0.10; 7.0.5 makes pages that stay blank) and a g++ with -std=c++2c. Without a screen,
run it under xvfb-run. From the root of processing-cpp.github.io:
    python3 mode_sites/build_logos.py ~/sketchbook/modes/CppMode
then run clone_mode_sites.py. Set CXX to pick the compiler, such as CXX=g++-14.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ORDER = ["cpp", "rust", "lua", "scheme"]     # keys 1 to 4 in the sketch
ROOT = Path.cwd()
SKETCH = ROOT / "mode_sites" / "logos" / "Mode_Logos.pde"
CXX = os.environ.get("CXX", "g++")
DEFS = ["-DPROCESSING_HAS_STB_IMAGE", "-DPROCESSING_HAS_STB_TRUETYPE"]
EM = ["-sUSE_GLFW=3", "-sLEGACY_GL_EMULATION=1", "-sGL_UNSAFE_OPTS=0",
      "-sMAX_WEBGL_VERSION=2"]


def swap(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"expected exactly one {old!r}")
    return text.replace(old, new)


def one_logo(number, w, h):
    """The sketch showing a single logo in a w by h window."""
    code = swap(SKETCH.read_text(), "int only = 0;", f"int only = {number};")
    return swap(code, "size(800, 800);", f"size({w}, {h});")


def translate(code, mode_dir):
    r = subprocess.run(
        ["java", "-cp", str(mode_dir / "mode/CppMode.jar"), "processing.mode.cpp.CppCLI", "--mode-folder", str(mode_dir),
         "--native-lib", str(mode_dir / "libs/linux-x64/libcppmode-ts.so")],
        input=code, capture_output=True, text=True)
    if r.returncode or not r.stdout.strip():
        sys.exit(r.stderr)
    return r.stdout


def run(*cmd, **kw):
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def main():
    if len(sys.argv) != 2 or not SKETCH.exists():
        sys.exit(__doc__)
    mode_dir = Path(sys.argv[1]).expanduser().resolve()
    src = mode_dir / "src"
    engine = ["Processing", "Processing_defaults"]
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        jobs = []
        for e in engine:
            jobs.append([CXX, "-std=c++2c", "-O1", "-w", *DEFS, "-I", src, "-c", src / f"{e}.cpp", "-o", tmp / f"{e}.o"])
        for e in engine + ["wasm_stubs"]:
            jobs.append(["em++", "-std=c++2c", "-Oz", "-w", *DEFS, *EM, "-I", src, "-c", src / f"{e}.cpp", "-o", tmp / f"{e}.em.o"])
        for j in [subprocess.Popen([str(c) for c in j]) for j in jobs]:
            if j.wait():
                sys.exit("the engine did not compile")
        for number, key in enumerate(ORDER, 1):
            out = ROOT / "assets" if key == "cpp" else ROOT.parent / f"processing-{key}.github.io" / "content" / "assets"
            out.mkdir(parents=True, exist_ok=True)

            # the live sketch, big enough to stay sharp on phones; logo_sketch.html scales it to fit
            # once the logo has landed it stops drawing, until a click drops it again
            code = one_logo(number, 900, 1050)
            code = swap(code, "  background(255);\n", "  background(255);\n  if (frameCount - startFrame > 200) noLoop();\n")
            code = swap(code, "void mousePressed() {\n", "void mousePressed() {\n  loop();\n")
            code = swap(code, "void keyPressed() {\n", "void keyPressed() {\n  loop();\n")
            (tmp / "web.cpp").write_text(translate(code, mode_dir))
            run("em++", "-std=c++2c", "-Oz", "-w", *EM, "-sALLOW_MEMORY_GROWTH=1", "-I", src, tmp / "web.cpp",
                *(tmp / f"{e}.em.o" for e in engine + ["wasm_stubs"]), "-o", tmp / "logo_sketch.js")
            for name in ("logo_sketch.js", "logo_sketch.wasm"):
                shutil.copyfile(tmp / name, out / name)

            # the top bar picture: the sketch saves its own window once the parts have landed
            code = one_logo(number, 200, 200)
            code = swap(code, "  background(255);\n", "  background(255);\n  if (frameCount > 200) exit();\n")
            code = re.sub(r"\n}\n(\n// t goes from 0)", rf'\n  if (frameCount == 200) saveFrame("{key}-logo.png");\n}}\n\1', code)
            (tmp / "png.cpp").write_text(translate(code, mode_dir))
            run(CXX, "-std=c++2c", "-O1", "-w", "-I", src, tmp / "png.cpp", *(tmp / f"{e}.o" for e in engine),
                "-lglfw", "-lGLEW", "-lGL", "-lGLU", "-lm", "-pthread", "-o", tmp / "png")
            run(tmp / "png", cwd=tmp)
            shutil.copyfile(tmp / f"{key}-logo.png", out / f"{key}-logo.png")
            print(f"{key}: {out}")

    # the C++ home page's editor starts with the same sketch
    index = ROOT / "index.html"
    text = index.read_text()
    a = text.index("const HERO_DEFAULT = `") + len("const HERO_DEFAULT = `")
    b = text.index("`;", a)
    code = one_logo(1, 600, 700).rstrip()
    if "`" in code or "${" in code or "\\" in code:
        sys.exit("the sketch has characters that need escaping in index.html")
    index.write_text(text[:a] + code + text[b:])


if __name__ == "__main__":
    main()
