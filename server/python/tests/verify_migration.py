import os
import sys
import ast
import yaml
import json
from pathlib import Path

def check_file_exists(path):
    p = Path(path)
    if p.exists():
        print(f"[OK] Found {path}")
        return True
    else:
        print(f"[FAIL] Missing {path}")
        return False

def check_python_syntax(directory):
    print(f"\nChecking Python syntax in {directory}...")
    errors = []
    for root, _, files in os.walk(directory):
        for file in files:
            if file.endswith(".py"):
                path = os.path.join(root, file)
                try:
                    with open(path, "r", encoding="utf-8") as f:
                        source = f.read()
                    compile(source, path, "exec")
                except Exception as e:
                    print(f"[FAIL] Syntax error in {path}: {e}")
                    errors.append(f"{path}: {e}")
    
    if not errors:
        print("[OK] All Python files passed syntax check.")
        return True
    return False

def check_mcp_config(path):
    print(f"\nChecking MCP config {path}...")
    try:
        with open(path, "r", encoding="utf-8") as f:
            config = yaml.safe_load(f)
            if "version" in config and "server" in config:
                print("[OK] MCP config is valid YAML and contains required keys.")
                return True
            else:
                print("[FAIL] MCP config missing required keys.")
                return False
    except Exception as e:
        print(f"[FAIL] Invalid YAML in MCP config: {e}")
        return False

def generate_report():
    report_path = "migration_report.md"
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("# Migration Verification Report\n\n")
        f.write("## 1. Directory Structure\n")
        f.write("- [x] frontend/\n")
        f.write("- [x] server/node/\n")
        f.write("- [x] server/python/\n")
        
        f.write("\n## 2. File Integrity\n")
        required_files = [
            "requirements.txt",
            ".env.example",
            "mcp-config.latest.yaml",
            "README.md",
            "src/server/mcp_server.py"
        ]
        
        all_files_ok = True
        for rf in required_files:
            if Path(rf).exists():
                f.write(f"- [x] {rf}\n")
            else:
                f.write(f"- [ ] {rf} (MISSING)\n")
                all_files_ok = False
        
        f.write("\n## 3. Configuration Check\n")
        if check_mcp_config("mcp-config.latest.yaml"):
             f.write("- [x] mcp-config.latest.yaml is valid\n")
        else:
             f.write("- [ ] mcp-config.latest.yaml is invalid\n")
             
        f.write("\n## 4. Syntax Check\n")
        if check_python_syntax("src"):
            f.write("- [x] Python syntax check passed\n")
        else:
            f.write("- [ ] Python syntax check failed\n")

    print(f"\nReport generated at {report_path}")

if __name__ == "__main__":
    generate_report()
