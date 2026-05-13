"""Build a visual codebase dependency graph for Cipher Clash."""
import graphviz
import os
import re
from pathlib import Path
from collections import defaultdict

ROOT = Path(r"c:\PROJECTS\guesser")

# ── 1. Collect all source files ──
all_files = []
for ext in ("*.ts", "*.tsx", "*.sql", "*.json"):
    for f in ROOT.rglob(ext):
        rel = str(f.relative_to(ROOT)).replace(os.sep, "/")
        if "node_modules" in rel or ".git" in rel or "dist/" in rel:
            continue
        all_files.append(rel)

# ── 2. Parse imports from TS/TSX ──
ts_files = [f for f in all_files if f.endswith((".ts", ".tsx"))]
import_re = re.compile(r"""(?:import|from)\s+['"](@[^'"]+|\.\.?/[^'"]+)['"]""")
imports_map = defaultdict(set)

for fpath in ts_files:
    try:
        content = (ROOT / fpath).read_text(encoding="utf-8", errors="ignore")
        for m in import_re.findall(content):
            imports_map[fpath].add(m)
    except Exception:
        pass

# ── 3. Package definitions ──
packages = {
    "apps/mobile":          {"color": "#FF3B5C", "label": "Mobile App\n(Expo)"},
    "apps/web":             {"color": "#FF6B8A", "label": "Web App"},
    "packages/ui":          {"color": "#3B82F6", "label": "UI Package\n(Components)"},
    "packages/game-engine": {"color": "#10B981", "label": "Game Engine\n(Pure Logic)"},
    "packages/types":       {"color": "#F59E0B", "label": "Shared Types"},
    "packages/utils":       {"color": "#8B5CF6", "label": "Utils\n(Validation)"},
    "packages/supabase":    {"color": "#06B6D4", "label": "Supabase Client\n(Realtime)"},
    "packages/config":      {"color": "#6B7280", "label": "Config\n(ESLint/TS)"},
    "supabase":             {"color": "#3ECF8E", "label": "Supabase Backend\n(13 Migrations\n8 Edge Functions)"},
}

# Count files per package
pkg_file_counts = defaultdict(int)
for f in all_files:
    for pkg in packages:
        if f.startswith(pkg + "/"):
            pkg_file_counts[pkg] += 1
            break

# Build edges from actual imports
edges = set()
for fpath, imps in imports_map.items():
    src_pkg = None
    for pkg in packages:
        if fpath.startswith(pkg + "/"):
            src_pkg = pkg
            break
    if not src_pkg:
        continue
    for imp in imps:
        if "@cipher-clash/" in imp:
            target_name = imp.split("@cipher-clash/")[1].split("/")[0]
            target_pkg = f"packages/{target_name}"
            if target_pkg in packages and target_pkg != src_pkg:
                edges.add((src_pkg, target_pkg))

# ── 4. Build per-package file breakdown ──
file_stats = {}
for pkg in packages:
    ts_count = sum(1 for f in all_files if f.startswith(pkg + "/") and f.endswith((".ts", ".tsx")))
    sql_count = sum(1 for f in all_files if f.startswith(pkg + "/") and f.endswith(".sql"))
    json_count = sum(1 for f in all_files if f.startswith(pkg + "/") and f.endswith(".json"))
    file_stats[pkg] = {"ts": ts_count, "sql": sql_count, "json": json_count}

# ── 5. Render main dependency graph ──
g = graphviz.Digraph("codebase", format="png")
g.attr(rankdir="TB", bgcolor="#0F172A", fontname="Inter", pad="0.8", nodesep="0.6", ranksep="0.8")
g.attr("node", shape="box", style="filled,rounded", fontname="Inter", fontsize="11",
       fontcolor="white", penwidth="2", margin="0.15,0.1")
g.attr("edge", penwidth="1.5", arrowsize="0.8")

# Title
g.attr(label="Cipher Clash — Codebase Dependency Graph\n160+ files | 9 packages | 6 test suites (19 tests)",
       labelloc="t", fontsize="16", fontcolor="white", fontname="Inter Bold")

for pkg, info in packages.items():
    count = pkg_file_counts.get(pkg, 0)
    label = f'{info["label"]}\n({count} files)'
    g.node(pkg, label=label, fillcolor=info["color"], color=info["color"] + "88")

# Actual import edges (solid)
for src, tgt in edges:
    g.edge(src, tgt, color="#94A3B8")

# Known architectural dependencies (dashed, if not already found)
manual_edges = [
    ("apps/mobile", "packages/ui"),
    ("apps/mobile", "packages/supabase"),
    ("apps/mobile", "packages/game-engine"),
    ("apps/web", "packages/ui"),
    ("packages/supabase", "packages/types"),
    ("packages/game-engine", "packages/types"),
    ("packages/game-engine", "packages/utils"),
    ("packages/utils", "packages/types"),
]
for s, t in manual_edges:
    if (s, t) not in edges:
        g.edge(s, t, color="#64748B", style="dashed")

out = ROOT / "docs" / "diagrams" / "codebase_graph"
g.render(str(out), cleanup=True)

# ── 6. Render per-module detail graph ──
d = graphviz.Digraph("module_detail", format="png")
d.attr(rankdir="LR", bgcolor="#0F172A", fontname="Inter", pad="0.5")
d.attr("node", shape="record", style="filled,rounded", fontname="Consolas", fontsize="9",
       fontcolor="white", penwidth="1")
d.attr(label="Cipher Clash — Module File Breakdown",
       labelloc="t", fontsize="14", fontcolor="white", fontname="Inter Bold")

for pkg, info in packages.items():
    files_in_pkg = sorted([f.replace(pkg + "/", "") for f in all_files
                           if f.startswith(pkg + "/") and f.endswith((".ts", ".tsx", ".sql"))])
    if not files_in_pkg:
        continue
    # Group by directory
    dirs = defaultdict(list)
    for f in files_in_pkg:
        parts = f.rsplit("/", 1)
        dir_name = parts[0] if len(parts) > 1 else "."
        dirs[dir_name].append(parts[-1] if len(parts) > 1 else f)

    rows = []
    for dir_name in sorted(dirs.keys()):
        file_list = "\\l".join(dirs[dir_name]) + "\\l"
        rows.append(f"{dir_name}/|{file_list}")

    label_parts = "|".join(f"{{{r}}}" for r in rows[:6])  # limit rows
    label = f"{{{pkg}|{{{label_parts}}}}}"
    d.node(pkg, label=label, fillcolor=info["color"] + "CC")

out2 = ROOT / "docs" / "diagrams" / "module_detail"
d.render(str(out2), cleanup=True)

# ── 7. Summary ──
print(f"✅ Codebase graph: {len(packages)} packages, {len(edges)} import edges, {len(all_files)} total files")
print(f"   Saved: {out}.png")
print(f"   Saved: {out2}.png")
print()
for pkg in sorted(packages.keys()):
    s = file_stats[pkg]
    total = s["ts"] + s["sql"] + s["json"]
    print(f"   {pkg:30s}  {total:3d} files  (TS:{s['ts']} SQL:{s['sql']} JSON:{s['json']})")
