"""Validate only approved entries. Never infer approval from directory contents.

Release checklist for PURRCHIME-GALLERY-PILOT-01 / 6B-12 and later clips:
Publish each approved MP4 first, then its JPEG, using fresh paths for
replacements. Keep previous URLs available to cached clients. Verify live
bytes, MIME and video byte ranges before adding a language pair to
catalog/videos-v1.json. Omit missing languages and games without clips.
Run python3 .github/check_videos.py before publishing the index, then
compare the public JSON with the release commit. Leave v1.json untouched.
"""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Duplicate JSON field")
    return result


def validate(raw):
    if len(raw) > 65536:
        raise ValueError("Video index exceeds 64 KiB")
    data = json.loads(raw.decode("utf-8"), object_pairs_hook=unique)
    if (not isinstance(data, dict) or set(data) != {"version", "videos"}
            or type(data["version"]) is not int or data["version"] != 1
            or not isinstance(data["videos"], list) or len(data["videos"]) > 64):
        raise ValueError("Invalid video index")
    catalog = json.loads((ROOT / "catalog/v1.json").read_bytes())
    ids = {row["gameId"] for key in ("games", "upcoming") for row in catalog[key]}
    seen = set()
    for item in data["videos"]:
        if not isinstance(item, dict) or item.get("gameId") not in ids:
            raise ValueError("Unknown game")
        game = item["gameId"]
        languages = set(item) - {"gameId"}
        if game in seen or not languages or not languages <= {"tr", "en"}:
            raise ValueError(f"Invalid or duplicate entry for {game}")
        seen.add(game)
        for language in languages:
            pair = item[language]
            if not isinstance(pair, dict) or set(pair) != {"video", "poster"}:
                raise ValueError(f"Incomplete media for {game}/{language}")
            for key, suffix in (("video", "mp4"), ("poster", "jpg")):
                path = pair[key]
                pattern = r"catalog/(?:pilot|videos)/(?:[a-z0-9_-]+/)*[a-z0-9_-]+\." + suffix
                if not isinstance(path, str) or not re.fullmatch(pattern, path):
                    raise ValueError(f"Invalid {key} path for {game}/{language}")
                file = ROOT / path
                if file.resolve() != file or not file.is_file():
                    raise ValueError(f"Missing or linked asset {path}")
                with file.open("rb") as stream:
                    header = stream.read(12)
                if not (header[4:8] == b"ftyp" if key == "video" else header.startswith(b"\xff\xd8\xff")):
                    raise ValueError(f"Unexpected media format {path}")
    return len(seen)


if __name__ == "__main__":
    count = validate((ROOT / "catalog/videos-v1.json").read_bytes())
    print(f"Validated {count} video entries")
