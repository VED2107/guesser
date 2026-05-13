"""
Build a comprehensive JSON graph of the entire Cipher Clash codebase.
Outputs: docs/codebase_graph.json

This file is the single source of truth for any AI agent to understand:
- Every file, its purpose, exports, imports
- Package ownership (which agent owns what)
- Dependency edges between files and packages
- Test coverage mapping
- Database schema references
"""

import json
import os
import re
from pathlib import Path
from collections import defaultdict

ROOT = Path(r"c:\PROJECTS\guesser")

# ── Agent ownership map ──
AGENT_OWNERSHIP = {
    "apps/mobile":          "claude",
    "apps/web":             "claude",
    "packages/ui":          "claude",
    "packages/config":      "claude",
    "packages/game-engine": "codex",
    "packages/types":       "codex",
    "packages/utils":       "codex",
    "packages/supabase":    "gemini",
    "supabase":             "gemini",
    "docs":                 "shared",
    "scripts":              "shared",
    ".github":              "codex",
}

# ── Package metadata ──
PACKAGE_META = {
    "apps/mobile": {
        "name": "@cipher-clash/mobile",
        "description": "Expo Router mobile app with NativeWind, Zustand, TanStack Query",
        "tech": ["expo", "react-native", "expo-router", "nativewind", "zustand", "tanstack-query"],
    },
    "apps/web": {
        "name": "@cipher-clash/web",
        "description": "Web deployment app via Expo Web",
        "tech": ["expo", "react-native-web"],
    },
    "packages/ui": {
        "name": "@cipher-clash/ui",
        "description": "Shared UI components and design tokens (colors, typography, spacing, animations)",
        "tech": ["react-native", "nativewind"],
    },
    "packages/game-engine": {
        "name": "@cipher-clash/game-engine",
        "description": "Pure deterministic game engine - board generation, clue validation, guess processing, win detection",
        "tech": ["typescript", "vitest"],
    },
    "packages/types": {
        "name": "@cipher-clash/types",
        "description": "Shared TypeScript interfaces for game, room, user, database, and realtime events",
        "tech": ["typescript"],
    },
    "packages/utils": {
        "name": "@cipher-clash/utils",
        "description": "Shared utilities - seeded RNG, Zod validation schemas, formatting helpers, room code generation",
        "tech": ["typescript", "zod"],
    },
    "packages/supabase": {
        "name": "@cipher-clash/supabase",
        "description": "Supabase client, typed queries/mutations, realtime channel handlers, presence",
        "tech": ["supabase-js", "typescript"],
    },
    "packages/config": {
        "name": "@cipher-clash/config",
        "description": "Shared ESLint, TypeScript, and Tailwind configurations",
        "tech": ["eslint", "typescript", "tailwindcss"],
    },
    "supabase": {
        "name": "supabase-backend",
        "description": "Supabase project - 13 SQL migrations, 8 Edge Functions, RLS policies, seed data",
        "tech": ["postgresql", "deno", "supabase-cli"],
    },
}

# ── Regex patterns ──
IMPORT_RE = re.compile(r"""(?:import|export)\s+.*?from\s+['"]([^'"]+)['"]""", re.MULTILINE)
EXPORT_RE = re.compile(r"""export\s+(?:default\s+)?(?:const|function|class|interface|type|enum)\s+(\w+)""")
SQL_TABLE_RE = re.compile(r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?(\w+)", re.IGNORECASE)
SQL_INDEX_RE = re.compile(r"CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)", re.IGNORECASE)
SQL_POLICY_RE = re.compile(r"CREATE\s+POLICY\s+['\"]?(\w+)", re.IGNORECASE)
EDGE_FN_RE = re.compile(r"Deno\.serve", re.IGNORECASE)


def get_agent(filepath: str) -> str:
    """Determine which agent owns a file."""
    for prefix, agent in sorted(AGENT_OWNERSHIP.items(), key=lambda x: -len(x[0])):
        if filepath.startswith(prefix + "/") or filepath.startswith(prefix + "\\"):
            return agent
    return "shared"


def get_package(filepath: str) -> str | None:
    """Get the package a file belongs to."""
    for pkg in PACKAGE_META:
        if filepath.startswith(pkg + "/"):
            return pkg
    return None


def categorize_file(filepath: str) -> str:
    """Determine file category."""
    if "__tests__" in filepath or ".test." in filepath or ".spec." in filepath:
        return "test"
    if "migrations" in filepath and filepath.endswith(".sql"):
        return "migration"
    if filepath.endswith(".sql"):
        return "sql"
    if "functions/" in filepath and filepath.endswith(".ts"):
        return "edge-function"
    if "/stores/" in filepath:
        return "store"
    if "/components/" in filepath:
        return "component"
    if "/tokens/" in filepath:
        return "design-token"
    if "/queries/" in filepath:
        return "query"
    if "/mutations/" in filepath:
        return "mutation"
    if "/realtime/" in filepath:
        return "realtime"
    if filepath.endswith((".json", ".yaml", ".yml", ".toml")):
        return "config"
    if filepath.endswith((".ts", ".tsx")):
        return "source"
    if filepath.endswith(".md"):
        return "documentation"
    if filepath.endswith(".css"):
        return "style"
    return "other"


def parse_ts_file(filepath: Path) -> dict:
    """Parse a TypeScript file for imports and exports."""
    try:
        content = filepath.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return {"imports": [], "exports": [], "lines": 0}

    imports = []
    for m in IMPORT_RE.finditer(content):
        imports.append(m.group(1))

    exports = []
    for m in EXPORT_RE.finditer(content):
        exports.append(m.group(1))

    lines = content.count("\n") + 1
    return {"imports": list(set(imports)), "exports": list(set(exports)), "lines": lines}


def parse_sql_file(filepath: Path) -> dict:
    """Parse a SQL file for tables, indexes, policies."""
    try:
        content = filepath.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return {"tables": [], "indexes": [], "policies": [], "lines": 0}

    tables = [m.group(1) for m in SQL_TABLE_RE.finditer(content)]
    indexes = [m.group(1) for m in SQL_INDEX_RE.finditer(content)]
    policies = [m.group(1) for m in SQL_POLICY_RE.finditer(content)]
    lines = content.count("\n") + 1
    return {"tables": tables, "indexes": indexes, "policies": policies, "lines": lines}


def parse_edge_function(filepath: Path) -> dict:
    """Parse an Edge Function file."""
    try:
        content = filepath.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return {"is_edge_function": False, "imports": [], "lines": 0}

    is_edge = bool(EDGE_FN_RE.search(content))
    imports = [m.group(1) for m in IMPORT_RE.finditer(content)]
    lines = content.count("\n") + 1
    return {"is_edge_function": is_edge, "imports": list(set(imports)), "lines": lines}


def resolve_import(source_file: str, import_path: str) -> str | None:
    """Resolve an import path to a package name."""
    if import_path.startswith("@cipher-clash/"):
        pkg_name = import_path.split("/")[1]
        return f"packages/{pkg_name}"
    if import_path.startswith("."):
        source_dir = os.path.dirname(source_file)
        resolved = os.path.normpath(os.path.join(source_dir, import_path)).replace("\\", "/")
        return resolved
    return None


def main():
    # ── Collect all files ──
    all_files = []
    for root_dir, dirs, files in os.walk(ROOT):
        # Skip unwanted directories
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", "dist", ".turbo", ".expo", ".husky")]
        for fname in files:
            full = Path(root_dir) / fname
            rel = str(full.relative_to(ROOT)).replace("\\", "/")
            all_files.append(rel)

    # ── Build file nodes ──
    file_nodes = {}
    for rel in sorted(all_files):
        full = ROOT / rel
        pkg = get_package(rel)
        agent = get_agent(rel)
        category = categorize_file(rel)

        node = {
            "path": rel,
            "package": pkg,
            "agent": agent,
            "category": category,
            "size_bytes": full.stat().st_size if full.exists() else 0,
        }

        # Parse based on file type
        if rel.endswith((".ts", ".tsx")) and "node_modules" not in rel:
            if "functions/" in rel and category == "edge-function":
                parsed = parse_edge_function(full)
                node.update(parsed)
            else:
                parsed = parse_ts_file(full)
                node.update(parsed)
        elif rel.endswith(".sql"):
            parsed = parse_sql_file(full)
            node.update(parsed)
        elif rel.endswith(".json") and full.stat().st_size < 5000:
            try:
                data = json.loads(full.read_text(encoding="utf-8"))
                if "name" in data:
                    node["package_name"] = data.get("name")
                if "dependencies" in data:
                    node["dependencies"] = list(data["dependencies"].keys())
                if "devDependencies" in data:
                    node["dev_dependencies"] = list(data["devDependencies"].keys())
            except Exception:
                pass

        file_nodes[rel] = node

    # ── Build dependency edges ──
    edges = []
    for rel, node in file_nodes.items():
        if "imports" not in node:
            continue
        for imp in node["imports"]:
            target_pkg = resolve_import(rel, imp)
            if target_pkg:
                edges.append({
                    "source": rel,
                    "target": imp,
                    "resolved_package": target_pkg if target_pkg.startswith("packages/") else None,
                    "type": "package" if imp.startswith("@cipher-clash/") else "relative" if imp.startswith(".") else "external",
                })

    # ── Build package-level dependency graph (cross-package only) ──
    pkg_deps = defaultdict(set)
    for edge in edges:
        if edge["type"] != "package":
            continue  # Only count @cipher-clash/* cross-package imports
        src_pkg = get_package(edge["source"])
        tgt_pkg = edge.get("resolved_package")
        if src_pkg and tgt_pkg and src_pkg != tgt_pkg:
            pkg_deps[src_pkg].add(tgt_pkg)

    # ── Build test coverage map ──
    test_files = [f for f in all_files if "__tests__" in f or ".test." in f or ".spec." in f]
    test_map = {}
    for tf in test_files:
        # Infer what module it tests from filename
        base = os.path.basename(tf).replace(".test.ts", "").replace(".spec.ts", "")
        pkg = get_package(tf)
        if pkg:
            test_map[tf] = {
                "tests_module": base,
                "package": pkg,
                "source_file": f"{pkg}/src/{base}.ts" if f"{pkg}/src/{base}.ts" in file_nodes else None,
            }

    # ── Build database schema summary ──
    db_tables = []
    db_indexes = []
    db_policies = []
    for rel, node in file_nodes.items():
        if node["category"] == "migration":
            db_tables.extend(node.get("tables", []))
            db_indexes.extend(node.get("indexes", []))
            db_policies.extend(node.get("policies", []))

    # ── Stats ──
    stats = {
        "total_files": len(all_files),
        "total_ts_files": sum(1 for f in all_files if f.endswith((".ts", ".tsx"))),
        "total_sql_files": sum(1 for f in all_files if f.endswith(".sql")),
        "total_lines": sum(n.get("lines", 0) for n in file_nodes.values()),
        "total_exports": sum(len(n.get("exports", [])) for n in file_nodes.values()),
        "total_tests": len(test_files),
        "total_db_tables": len(db_tables),
        "total_edge_functions": sum(1 for n in file_nodes.values() if n.get("is_edge_function")),
        "packages": len(PACKAGE_META),
        "files_by_agent": {
            "claude": sum(1 for n in file_nodes.values() if n["agent"] == "claude"),
            "codex": sum(1 for n in file_nodes.values() if n["agent"] == "codex"),
            "gemini": sum(1 for n in file_nodes.values() if n["agent"] == "gemini"),
            "shared": sum(1 for n in file_nodes.values() if n["agent"] == "shared"),
        },
        "files_by_category": {},
    }
    cat_counts = defaultdict(int)
    for n in file_nodes.values():
        cat_counts[n["category"]] += 1
    stats["files_by_category"] = dict(sorted(cat_counts.items()))

    # ── Assemble final graph ──
    graph = {
        "_meta": {
            "description": "Cipher Clash codebase graph - single source of truth for AI agents",
            "version": "1.0.0",
            "generated_by": "scripts/build_codebase_json.py",
            "usage": "Read this file to understand file locations, ownership, imports/exports, and dependencies before making changes.",
        },
        "stats": stats,
        "packages": {
            pkg: {
                **meta,
                "agent": AGENT_OWNERSHIP.get(pkg, "shared"),
                "depends_on": sorted(pkg_deps.get(pkg, set())),
                "file_count": sum(1 for f in all_files if f.startswith(pkg + "/")),
            }
            for pkg, meta in PACKAGE_META.items()
        },
        "agent_boundaries": {
            "claude": {
                "owns": ["apps/mobile", "apps/web", "packages/ui", "packages/config"],
                "rule": "DO NOT modify packages/game-engine, packages/types, packages/utils, supabase/",
            },
            "codex": {
                "owns": ["packages/game-engine", "packages/types", "packages/utils", ".github"],
                "rule": "DO NOT modify apps/, packages/ui, packages/supabase, supabase/",
            },
            "gemini": {
                "owns": ["packages/supabase", "supabase"],
                "rule": "DO NOT modify apps/, packages/ui, packages/game-engine, packages/types, packages/utils",
            },
        },
        "database": {
            "tables": sorted(set(db_tables)),
            "indexes": sorted(set(db_indexes)),
            "policies": sorted(set(db_policies)),
            "migration_files": sorted([f for f in all_files if f.startswith("supabase/migrations/")]),
            "edge_functions": sorted([f for f in all_files if "supabase/functions/" in f and f.endswith(".ts")]),
            "seed_files": sorted([f for f in all_files if f.startswith("supabase/seeds/")]),
        },
        "test_coverage": test_map,
        "files": file_nodes,
        "dependency_edges": edges,
        "package_dependencies": {pkg: sorted(deps) for pkg, deps in pkg_deps.items()},
    }

    # ── Write output ──
    out_path = ROOT / "docs" / "codebase_graph.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(graph, f, indent=2, default=str)

    print(f"Codebase graph built: {out_path}")
    print(f"  Files: {stats['total_files']}")
    print(f"  TS/TSX: {stats['total_ts_files']}")
    print(f"  SQL: {stats['total_sql_files']}")
    print(f"  Lines: {stats['total_lines']}")
    print(f"  Exports: {stats['total_exports']}")
    print(f"  Tests: {stats['total_tests']}")
    print(f"  DB Tables: {stats['total_db_tables']}")
    print(f"  Edge Functions: {stats['total_edge_functions']}")
    print(f"  Agent split: {stats['files_by_agent']}")


if __name__ == "__main__":
    main()
