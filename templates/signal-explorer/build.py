#!/usr/bin/env python3
"""Build an offline signal explorer from normalized JSON."""
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
DATA = re.compile(r'(<script id="dataset" type="application/json">).*?(</script>)', re.S)
CORE = re.compile(r'(<script id="shared-pulse-map">\n).*?(</script>)', re.S)


def replace_script(html, pattern, contents):
    updated, count = pattern.subn(lambda match: match[1] + contents + match[2], html)
    if count != 1:
        raise ValueError("Expected exactly one matching script block.")
    return updated


def is_int(value):
    return type(value) is int


def validate(data):
    if not isinstance(data, dict) or not isinstance(data.get("entries"), list) or not data["entries"]:
        raise ValueError("Expected an object with a nonempty entries array.")
    for key in ("title", "label", "description"):
        if not isinstance(data.get(key), str) or (key == "title" and not data[key].strip()):
            raise ValueError(f"Expected a text {key}.")
    gap = data.get("gapUs", 20000)
    if not is_int(gap) or gap <= 0:
        raise ValueError("gapUs must be a positive integer.")
    recordings = data.get("recordings", "")
    if not isinstance(recordings, str) or (recordings and (
        recordings.startswith("/") or not recordings.endswith("/") or
        any(character in recordings for character in ":\\?#") or
        any(character.isspace() for character in recordings)
    )):
        raise ValueError("recordings must be a URL-encoded relative directory prefix ending in a slash.")

    for index, entry in enumerate(data["entries"], 1):
        def problem(message):
            raise ValueError(f"Entry {index}: {message}")

        if not isinstance(entry, dict) or any(
            not isinstance(entry.get(key), str) or not entry[key] for key in ("file", "name")
        ):
            problem("expected a file and name.")
        if entry.get("kind") == "raw":
            timings = entry.get("timings")
            encoding = entry.get("encoding", "alternating")
            if encoding not in ("alternating", "signed"):
                problem("encoding must be alternating or signed.")
            if not isinstance(timings, list) or not timings or any(
                not is_int(value) or value == 0 or (encoding == "alternating" and value < 0)
                for value in timings
            ):
                problem("expected nonzero integer timings, positive for alternating captures.")
            frames = entry.get("frames", [])
            if not isinstance(frames, list) or any(
                not isinstance(frame, dict)
                or not is_int(frame.get("start"))
                or not is_int(frame.get("end"))
                or not 0 <= frame["start"] < frame["end"] <= len(timings)
                for frame in frames
            ):
                problem("expected valid half-open interval indexes for frames.")
        elif entry.get("kind") == "parsed":
            if not isinstance(entry.get("protocol"), str) or any(
                not isinstance(entry.get(key), str) or not re.fullmatch(r"[0-9a-fA-F]+", entry[key])
                for key in ("address", "command")
            ):
                problem("expected a protocol and hexadecimal address and command fields.")
        else:
            problem("kind must be raw or parsed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dataset", type=Path, help="Normalized capture JSON.")
    parser.add_argument("output", type=Path, help="Output HTML file.")
    args = parser.parse_args()
    try:
        data = json.loads(args.dataset.read_text(encoding="utf-8"))
        validate(data)
        example = (ROOT / "index.html").read_text(encoding="utf-8")
        payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
        rendered = replace_script(example, DATA, payload)
        rendered = replace_script(rendered, CORE, (ROOT / "pulse-map.js").read_text(encoding="utf-8"))
        args.output.write_text(rendered, encoding="utf-8")
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
