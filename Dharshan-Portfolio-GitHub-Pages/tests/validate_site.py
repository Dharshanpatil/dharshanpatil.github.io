"""Dependency-free checks for internal links, assets and accessibility references."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

SITE = Path(__file__).resolve().parent.parent / "site"

class PageCheck(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.anchors = []
        self.assets = []
        self.references = []
        self.duplicate_ids = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            if attrs["id"] in self.ids:
                self.duplicate_ids.append(attrs["id"])
            self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("href", "").startswith("#"):
            self.anchors.append(attrs["href"][1:])
        if tag in ("script", "img") and attrs.get("src"):
            self.assets.append(attrs["src"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.assets.append(attrs["href"])
        for name in ("aria-controls", "aria-labelledby", "aria-describedby"):
            if name in attrs:
                self.references.extend(attrs[name].split())

def main():
    check = PageCheck()
    check.feed((SITE / "index.html").read_text(encoding="utf-8"))
    assert not check.duplicate_ids, f"Duplicate element IDs: {check.duplicate_ids}"
    assert set(check.anchors) <= check.ids, f"Missing targets: {set(check.anchors) - check.ids}"
    assert set(check.references) <= check.ids, f"Missing ARIA targets: {set(check.references) - check.ids}"
    for asset in check.assets:
        url = urlsplit(asset)
        if not url.scheme and not url.netloc:
            assert not url.path.startswith("/"), f"Use relative asset links for Pages: {asset}"
            assert (SITE / url.path).is_file(), f"Missing asset: {asset}"
    required = {"bootScreen", "bootEnter", "bootProgress", "siteContent", "projects", "stack", "replayIntro"}
    assert required <= check.ids, f"Missing portfolio features: {required - check.ids}"
    print(f"PASS: {len(check.ids)} unique IDs, {len(check.anchors)} internal links, {len(check.assets)} assets.")

if __name__ == "__main__":
    main()
