#!/usr/bin/env python3
"""Search Wikimedia Commons for candidate photos of each JDM car.

Resumable: results are cached per car in tools/cache/, so re-running only
fetches what is missing. Handles HTTP 429 with exponential backoff.
"""
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "JDM-Advent-Calendar/1.0 (local project; image scouting)"}
CACHE = os.path.join(os.path.dirname(__file__), "cache")
os.makedirs(CACHE, exist_ok=True)

CARS = [
    ("supra_mk4", "Toyota Supra MK4 A80 1993"),
    ("skyline_r32", "Nissan Skyline GT-R R32"),
    ("skyline_r34", "Nissan Skyline GT-R R34"),
    ("rx7_fd", "Mazda RX-7 FD"),
    ("nsx_na1", "Honda NSX NA1"),
    ("ae86", "Toyota AE86 Trueno"),
    ("s13", "Nissan Silvia S13"),
    ("s15", "Nissan Silvia S15"),
    ("evo6", "Mitsubishi Lancer Evolution VI"),
    ("gc8", "Subaru Impreza GC8 WRX"),
    ("ek9", "Honda Civic EK9 Type R"),
    ("dc2", "Honda Integra DC2 Type R"),
    ("mx5_na", "Mazda MX-5 NA"),
    ("z32", "Nissan 300ZX Z32"),
    ("mr2_sw20", "Toyota MR2 SW20"),
    ("chaser_jzx100", "Toyota Chaser JZX100"),
    ("celica_gtfour", "Toyota Celica GT-Four ST205"),
    ("datsun_240z", "Datsun 240Z"),
    ("3000gt", "Mitsubishi 3000GT VR4"),
    ("prelude", "Honda Prelude"),
    ("soarer", "Toyota Soarer"),
    ("cappuccino", "Suzuki Cappuccino"),
    ("rx7_fc", "Mazda RX-7 FC"),
    ("180sx", "Nissan 180SX"),
]


def api(params, retries=6):
    params["format"] = "json"
    url = API + "?" + urllib.parse.urlencode(params)
    delay = 2.0
    for attempt in range(retries):
        req = urllib.request.Request(url, headers=UA)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < retries - 1:
                time.sleep(delay)
                delay *= 2
                continue
            raise
        except (urllib.error.URLError, TimeoutError):
            if attempt < retries - 1:
                time.sleep(delay)
                delay *= 2
                continue
            raise


def cached(name, fn):
    path = os.path.join(CACHE, name + ".json")
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    result = fn()
    with open(path, "w") as f:
        json.dump(result, f)
    return result


def search_files(term, limit=12):
    def fetch():
        data = api({
            "action": "query",
            "list": "search",
            "srsearch": term,
            "srnamespace": "6",
            "srlimit": str(limit),
        })
        return [h["title"] for h in data.get("query", {}).get("search", [])]
    return cached("search_" + term.replace(" ", "_"), fetch)


def image_info(titles):
    def fetch():
        out = []
        for i in range(0, len(titles), 20):
            batch = titles[i:i + 20]
            data = api({
                "action": "query",
                "titles": "|".join(batch),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": "1600",
            })
            for page in data.get("query", {}).get("pages", {}).values():
                ii = page.get("imageinfo")
                if not ii:
                    continue
                ii = ii[0]
                if ii.get("mime") not in ("image/jpeg", "image/png"):
                    continue
                meta = ii.get("extmetadata", {})
                out.append({
                    "title": page["title"],
                    "w": ii.get("width"),
                    "h": ii.get("height"),
                    "lic": meta.get("LicenseShortName", {}).get("value", "?"),
                    "author": meta.get("Artist", {}).get("value", "?")[:80],
                    "url": ii.get("thumburl") or ii.get("url"),
                })
            time.sleep(1.0)
        return out
    return cached("info_" + titles[0].replace(":", "").replace("/", "_").replace(" ", "_"), fetch)


def main():
    report = {}
    for key, term in CARS:
        titles = search_files(term)
        infos = image_info(titles)
        def score(x):
            s = 0
            if "Public domain" in x["lic"]:
                s += 3
            elif "CC" in x["lic"]:
                s += 2
            if x["w"] and x["w"] >= 1200:
                s += 2
            elif x["w"] and x["w"] >= 800:
                s += 1
            return s
        infos.sort(key=score, reverse=True)
        report[key] = infos[:6]
        print(f"### {key}")
        for x in infos[:6]:
            print(f"  {x['w']}x{x['h']} | {x['lic']} | {x['title']}")
        time.sleep(1.5)
    with open(os.path.join(os.path.dirname(__file__), "candidates.json"), "w") as f:
        json.dump(report, f, indent=1)


if __name__ == "__main__":
    main()
