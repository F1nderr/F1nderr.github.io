#!/usr/bin/env python3
"""Download the selected Wikimedia Commons photos for the advent calendar.

Each car maps to one exact Commons file title. The script fetches the
imageinfo (thumb URL, author, license, description URL), downloads the
1600px-wide thumbnail into assets/images/, and writes credits.json.
"""
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "JDM-Advent-Calendar/1.0 (local project; downloads curated images)"}
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")
os.makedirs(OUT, exist_ok=True)

# day -> (commons file title, filename on disk)
PICKS = [
    ("File:1993 Toyota Supra MK4 Las Vegas Fall 2025.jpg", "01-toyota-supra-mk4.jpg"),
    ("File:1989-1994 Nissan Skyline GT-R R32 - Hong Kong (49121817771).jpg", "02-nissan-skyline-gtr-r32.jpg"),
    ("File:1999 Nissan Skyline GT-R.jpg", "03-nissan-skyline-gtr-r34.jpg"),
    ("File:FD Mazda RX-7.jpg", "04-mazda-rx7-fd.jpg"),
    ("File:1991 Honda NSX (NA1) Coupe.jpg", "05-honda-nsx-na1.jpg"),
    ("File:Toyota Corolla Trueno AE86 Initial D at Montlhéry front.jpg", "06-toyota-ae86.jpg"),
    ("File:Nissan S13 Silvia.jpg", "07-nissan-silvia-s13.jpg"),
    ("File:2001 Nissan Silvia S15.jpg", "08-nissan-silvia-s15.jpg"),
    ("File:2000 Mitsubishi Lancer Evolution VI TME.jpg", "09-mitsubishi-lancer-evo-vi.jpg"),
    ("File:1997 Subaru Impreza (GC8 MY97) WRX sedan (14609043116).jpg", "10-subaru-impreza-wrx-gc8.jpg"),
    ("File:1997 Honda Civic Type R EK9.jpg", "11-honda-civic-ek9-type-r.jpg"),
    ("File:Honda Integra Type R 1997.jpg", "12-honda-integra-dc2-type-r.jpg"),
    ("File:Mazda MX-5 (NA) 01.jpg", "13-mazda-mx5-na.jpg"),
    ("File:1992 Nissan 300ZX Turbo.jpg", "14-nissan-300zx-z32.jpg"),
    ("File:1989-1991 Toyota MR2 (SW20) G-Limited coupe (13813691874).jpg", "15-toyota-mr2-sw20.jpg"),
    ("File:Toyota Chaser jzx100 1jz-gte trd.jpg", "16-toyota-chaser-jzx100.jpg"),
    ("File:Toyota CELICA 2.0 GT-FOUR (ST205) front.JPG", "17-toyota-celica-gt-four.jpg"),
    ("File:1971 Datsun 240Z bsj25.jpg", "18-datsun-240z.jpg"),
    ("File:1993 Mitsubishi 3000GT VR4 in Albany Black Pearl, Rear Right (St. Ignace 2023).jpg", "19-mitsubishi-3000gt-vr4.jpg"),
    ("File:Honda Prelude 2.0i Auto 1997.jpg", "20-honda-prelude.jpg"),
    ("File:1992 Toyota Soarer 2.5GT Twin Turbo.jpg", "21-toyota-soarer.jpg"),
    ("File:1995 Suzuki Cappuccino.jpg", "22-suzuki-cappuccino.jpg"),
    ("File:1985-1992 Mazda RX-7 FC.jpg", "23-mazda-rx7-fc.jpg"),
    ("File:Nissan 180SX (10641763935).jpg", "24-nissan-180sx.jpg"),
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
                time.sleep(delay); delay *= 2; continue
            raise
        except (urllib.error.URLError, TimeoutError):
            if attempt < retries - 1:
                time.sleep(delay); delay *= 2; continue
            raise


def strip_html(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    s = re.sub(r"\[\s*https?://\S+\s*\]", "", s)  # drop [http://...] links
    s = re.sub(r"\s+", " ", s).strip()
    return s or "unknown"


def main():
    credits = []
    for i, (title, fname) in enumerate(PICKS, 1):
        data = api({
            "action": "query",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1600",
        })
        pages = data.get("query", {}).get("pages", {})
        page = next(iter(pages.values()), None)
        ii = (page or {}).get("imageinfo")
        if not ii:
            print(f"!! no info for {title}")
            continue
        ii = ii[0]
        meta = ii.get("extmetadata", {})
        thumb = ii.get("thumburl")
        dest = os.path.join(OUT, fname)
        req = urllib.request.Request(thumb, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as r:
            blob = r.read()
        with open(dest, "wb") as f:
            f.write(blob)
        credits.append({
            "day": i,
            "file": fname,
            "title": title,
            "author": strip_html(meta.get("Artist", {}).get("value", "")),
            "license": meta.get("LicenseShortName", {}).get("value", "?"),
            "license_url": meta.get("LicenseShortName", {}).get("url", ""),
            "source_page": "https://commons.wikimedia.org/wiki/" + title.replace(" ", "_"),
            "original_url": ii.get("descriptionurl") or ii.get("url"),
            "bytes": len(blob),
        })
        print(f"ok {i:02d} {fname} ({len(blob)//1024} KB)")
        time.sleep(1.2)
    with open(os.path.join(os.path.dirname(__file__), "credits.json"), "w") as f:
        json.dump(credits, f, indent=1)
    print(f"done: {len(credits)} images")


if __name__ == "__main__":
    main()
