"""Read query + page totals for the last 16 months. No automatic content edits."""
import argparse
import calendar
import csv
import datetime
import json
import os
from pathlib import Path
import re
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
QUESTION = re.compile(
    r"^(?:who|whose|which|what|when|where|why|how|can|could|will|would|"
    r"should|may|is|do|does|did|are|was|were|has|have|must)\b|\?\s*$", re.I
)


def search_console(site, end):
    # Pass a read-only OAuth access token in the private shell environment only.
    year, month0 = divmod(end.year * 12 + end.month - 1 - 16, 12)
    start = datetime.date(year, month0 + 1, min(end.day, calendar.monthrange(year, month0 + 1)[1]))
    endpoint = "https://www.googleapis.com/webmasters/v3/sites/" + quote(site, safe="") + "/searchAnalytics/query"
    payload = dict(startDate=start.isoformat(), endDate=end.isoformat(), type="web",
                   dataState="final", dimensions=["query", "page"], rowLimit=25000, startRow=0,
                   dimensionFilterGroups=[dict(filters=[dict(dimension="query", operator="includingRegex",
                                                             expression=r"^(\S+\s+){4,}\S+$")])])
    print("Web search, final data only", start, end)
    while True:
        req = Request(endpoint, data=json.dumps(payload).encode(), headers={
            "Authorization": "Bearer " + os.environ["GSC_ACCESS_TOKEN"], "Content-Type": "application/json"})
        with urlopen(req, timeout=90) as response:
            rows = json.load(response).get("rows", [])
        for row in rows:
            yield dict(query=row["keys"][0], page=row["keys"][1], **row)
        if len(rows) < payload["rowLimit"]:
            break
        payload["startRow"] += len(rows)


def csv_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        aliases = {"top queries": "query", "top pages": "page", "average position": "position"}
        keys = [(x or "").strip().lower() for x in reader.fieldnames or []]
        reader.fieldnames = [aliases.get(k, k) for k in keys]
        if not {"query", "page", "clicks", "impressions", "position"} <= set(reader.fieldnames):
            raise ValueError("Use a combined Query, Page, Clicks, Impressions, Position export. Separate totals cannot be joined.")
        yield from reader


def select(rows):
    urls = {n.text for n in ET.parse(ROOT / "sitemap.xml").iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    results = []
    seen = set()
    for row in rows:
        q, page = row["query"], row["page"]
        if (q, page) in seen:
            raise ValueError("Aggregate by query and page across the entire time window first.")
        seen.add((q, page))
        clicks, imp, pos = [float(str(row[k]).replace(",", "")) for k in ("clicks", "impressions", "position")]
        words = len(q.split())
        if words < 5 or imp < 1000 or not 0 <= clicks < 0.01 * imp or not 8 <= pos <= 15:
            continue
        u = urlsplit(page)
        if u.hostname not in ("potteroverseas.com", "www.potteroverseas.com"):
            continue
        results.append(dict(query=q, page=page, impressions=int(imp), clicks=int(clicks),
                            ctrPercent=round(100 * clicks / imp, 5), position=pos,
                            words=words, scope="8+" if words >= 8 else "5-7",
                            question=bool(QUESTION.search(q.strip())), currentCanonical=page in urls))
    return sorted(results, key=lambda x: -x["impressions"])


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    source = cli.add_mutually_exclusive_group(required=True)
    source.add_argument("--csv", type=Path, help="Joint query/page CSV of full-period totals")
    source.add_argument("--site", choices=["sc-domain:potteroverseas.com", "https://potteroverseas.com/"])
    cli.add_argument("--end", type=datetime.date.fromisoformat, default=datetime.date.today())
    args = cli.parse_args()
    rows = select(csv_rows(args.csv) if args.csv else search_console(args.site, args.end))
    report = {"questions": [r for r in rows if r["question"] and r["currentCanonical"]],
              "review": [r for r in rows if not r["question"] or not r["currentCanonical"]]}
    output = ROOT / "tmp" / "opportunities.json"
    output.parent.mkdir(exist_ok=True)
    output.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(len(report["questions"]), "questions,", len(report["review"]), "requiring review.", output)
