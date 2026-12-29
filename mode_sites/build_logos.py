#!/usr/bin/env python3
"""Build the logo sketch on each home page from its source in mode_sites/logos/.

Each site shows its own logo, written in its own language and running on its own
mode's engine: cpp_logo.pde, rust_logo.rs, lua_logo.lua and scheme_logo.scm. The web
builds go in this repository's assets/ for C++, and in ../processing-<mode>.github.io/
content/assets/ for the others. The C++ home page's code view is updated too.

From the root of processing-cpp.github.io, name the modes to build and where each one's
source folder is, then run clone_mode_sites.py:
    python3 mode_sites/build_logos.py cpp=~/CppMode rust=~/RustMode lua=~/LuaMode scheme

It needs java for C++ and Rust, and
  cpp      em++ (emsdk 4.0.10; 7.0.5 makes pages that stay blank)
  rust     cargo with the wasm32-wasip1 target, and RustMode's jars in its mode/ folder
           (or RUST_CP set to a class path that has them)
  lua      cargo with the wasm32-unknown-emscripten target, and em++. Rust 1.90 works;
           newer ones do not link. LUA_CARGO sets the command, "cargo +1.90.0" if unset
  scheme   node

The pictures in the top bar are not made here: run a sketch in Processing and press s.
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path.cwd()
LOGOS = ROOT / "mode_sites" / "logos"
FILES = {"cpp": "cpp_logo.pde", "rust": "rust_logo.rs", "lua": "lua_logo.lua", "scheme": "scheme_logo.scm"}


def run(*cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def web_code(key):
    """The sketch in a window big enough to stay sharp on phones; the page scales it to fit."""
    code = (LOGOS / FILES[key]).read_text()
    old, new = ("(size 600 700)", "(size 900 1050)") if key == "scheme" else ("size(600, 700)", "size(900, 1050)")
    if code.count(old) != 1:
        sys.exit(f"{FILES[key]}: expected exactly one {old}")
    return code.replace(old, new)


def translate(*cmd, code):
    r = subprocess.run([str(c) for c in cmd], input=code, capture_output=True, text=True)
    if r.returncode or not r.stdout.strip():
        sys.exit(r.stderr or "the sketch did not translate")
    return r.stdout


def build_cpp(mode, tmp, out):
    src = mode / "src"
    flags = ["-std=c++2c", "-Oz", "-w", "-sUSE_GLFW=3", "-sLEGACY_GL_EMULATION=1", "-sGL_UNSAFE_OPTS=0",
             "-sMAX_WEBGL_VERSION=2", "-I", src]
    (tmp / "web.cpp").write_text(translate(
        "java", "-cp", mode / "mode/CppMode.jar", "processing.mode.cpp.CppCLI", "--mode-folder", mode,
        "--native-lib", mode / "libs/linux-x64/libcppmode-ts.so", code=web_code("cpp")))
    parts = {n: src / f"{n}.cpp" for n in ("Processing", "Processing_defaults", "wasm_stubs")} | {"web": tmp / "web.cpp"}
    jobs = [subprocess.Popen(["em++", *map(str, flags), "-DPROCESSING_HAS_STB_IMAGE", "-DPROCESSING_HAS_STB_TRUETYPE",
                              "-c", str(f), "-o", str(tmp / f"{n}.o")]) for n, f in parts.items()]
    if any([j.wait() for j in jobs]):
        sys.exit("the C++ sketch did not compile")
    run("em++", *flags, "-sALLOW_MEMORY_GROWTH=1", *(tmp / f"{n}.o" for n in parts), "-o", tmp / "logo_sketch.js")
    for name in ("logo_sketch.js", "logo_sketch.wasm"):
        shutil.copyfile(tmp / name, out / name)

    # the code view on the home page starts with the same sketch
    index = ROOT / "index.html"
    text = index.read_text()
    a = text.index("const HERO_DEFAULT = `") + len("const HERO_DEFAULT = `")
    b = text.index("`;", a)
    code = (LOGOS / FILES["cpp"]).read_text().rstrip()
    if "`" in code or "${" in code or "\\" in code:
        sys.exit("the sketch has characters that need escaping in index.html")
    index.write_text(text[:a] + code + text[b:])


def build_rust(mode, tmp, out):
    (tmp / "logo.rs").write_text(web_code("rust"))
    (tmp / "src").mkdir()
    run("java", "-cp", os.environ.get("RUST_CP", f"{mode}/mode/*"), "processing.mode.rust.RustCli",
        tmp / "logo.rs", tmp / "src" / "main.rs")
    (tmp / "Cargo.toml").write_text(f"""[package]
name = "logo"
version = "0.1.0"
edition = "2021"
[dependencies]
processing = {{ path = "{mode}", features = ["wasm"] }}
[profile.release]
opt-level = "s"
lto = true
strip = true
codegen-units = 1
[workspace]
""")
    run("cargo", "build", "--release", "--target", "wasm32-wasip1", "--target-dir", tmp / "target", cwd=tmp)
    shutil.copyfile(tmp / "target/wasm32-wasip1/release/logo.wasm", out / "logo_sketch.wasm")


def build_lua(mode, tmp, out):
    link = ["-sDISABLE_EXCEPTION_CATCHING=0", "-sMODULARIZE=1", "-sEXPORT_NAME=createLuaRunner",
            "-sALLOW_MEMORY_GROWTH=1", "-sEXPORTED_RUNTIME_METHODS=FS,HEAPU8"]
    env = dict(os.environ, RUSTFLAGS=" ".join("-Clink-arg=" + f for f in link), CARGO_PROFILE_RELEASE_OPT_LEVEL="s",
               CARGO_PROFILE_RELEASE_LTO="true")
    env.setdefault("CARGO_TARGET_DIR", str(tmp / "target"))
    run(*os.environ.get("LUA_CARGO", "cargo +1.90.0").split(), "build", "--release", "--target", "wasm32-unknown-emscripten",
        "--features", "wasm", cwd=mode / "runner", env=env)
    built = Path(env["CARGO_TARGET_DIR"]) / "wasm32-unknown-emscripten/release"
    shutil.copyfile(built / "luamode-runner.js", out / "luamode-runner.js")
    shutil.copyfile(built / "luamode_runner.wasm", out / "luamode-runner.wasm")
    (out / "logo_web.lua").write_text(web_code("lua"))


def build_scheme(mode, tmp, out):
    import json
    js = json.loads(translate("node", ROOT / "mode_sites/web/schemec.js", code=web_code("scheme")))
    if "js" not in js:
        sys.exit(f"the Scheme sketch did not compile: {js}")
    (out / "logo_web.js").write_text(js["js"])


def main():
    if len(sys.argv) < 2 or not LOGOS.is_dir():
        sys.exit(__doc__)
    for arg in sys.argv[1:]:
        key, _, folder = arg.partition("=")
        if key not in FILES or (key != "scheme" and not folder):
            sys.exit(__doc__)
        out = ROOT / "assets" if key == "cpp" else ROOT.parent / f"processing-{key}.github.io" / "content" / "assets"
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            globals()["build_" + key](Path(folder).expanduser().resolve(), Path(tmp), out)
        print(f"{key}: {out}")


if __name__ == "__main__":
    main()
