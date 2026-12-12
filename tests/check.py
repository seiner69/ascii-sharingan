"""Offline browser checks. Run from a clean checkout without private media."""
from pathlib import Path
import argparse
import os

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".cache" / "check"


def verify(page, screenshots):
    page.goto((ROOT / "eye" / "classic" / "index.html").as_uri())
    assert page.locator("canvas#c").is_visible()
    page.goto((ROOT / "eye" / "index.html").as_uri())
    assert page.locator(".eye-card").count() == 23
    name = page.locator("#curName")
    assert name.inner_text().startswith("3/23")
    names = set()
    for _ in range(23):
        names.add(name.inner_text())
        page.keyboard.press("ArrowRight")
    assert len(names) == 23 and name.inner_text().startswith("3/23")
    page.keyboard.press("m")
    assert "开" in page.locator("#btnTear").inner_text()
    page.keyboard.press("a")
    assert page.locator("#atlasPanel:not(.collapsed)").count() == 1
    page.keyboard.press("Escape")
    assert page.locator("#atlasPanel.collapsed").count() == 1
    print("Classic and atlas OK: 23 unique forms and keyboard controls")

    page.goto((ROOT / "video" / "index.html").as_uri())
    page.evaluate("window.readyFilm")
    assert page.evaluate("window.__timelines.sasuke.duration()") == 36
    page.locator("#play").click()
    page.wait_for_function('Number(document.querySelector("#scrub").value) > 0')
    page.locator("#play").click()
    assert page.locator("#play").inner_text() == "播放"
    assert page.evaluate("Object.keys(plates).length") == 0
    for n in (23, 43, 113, 249, 329, 455, 508, 531, 645, 710, 739, 768, 842, 944, 1046):
        # Downsample in the page so the test has no imaging dependencies.
        pixel = page.evaluate("""n => {
          window.renderFilm(n / 30);
          const c=document.createElement('canvas');
          c.width=96;c.height=54;
          const ctx=c.getContext('2d');
          ctx.imageSmoothingQuality='high';
          ctx.drawImage(document.querySelector('#film'),0,0,96,54);
          const p=ctx.getImageData(0,0,96,54).data;
          let sum=0, left=0, right=0;
          for(let j=0;j<p.length;j+=4){
            sum+=p[j]+p[j+1]+p[j+2];
            if(j/4%96<48)left+=p[j]-p[j+2];
            else right+=p[j+2]-p[j];
          }
          return [sum/(96*54*3),left,right];
        }""", n)
        assert pixel[0] > 6, (n, pixel)
        if n == 1046:
            assert min(pixel[1:]) > 8000, pixel
        if screenshots and n in (768, 1046):
            name = "fire" if n == 768 else "duet"
            page.locator("#film").screenshot(path=ROOT / "docs" / f"{name}.jpg",
                                             type="jpeg", quality=92)
    assert page.locator("#error").is_hidden()
    print("Player, 12 inserts, ignition and final eye positions OK")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--screenshots", action="store_true", help="Refresh the two README stills")
    args = parser.parse_args()
    CACHE.mkdir(exist_ok=True, parents=True)
    for key in ("TMPDIR", "TEMP", "TMP"):
        os.environ[key] = str(CACHE)
    errors, network = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--disable-gpu", f"--disk-cache-dir={CACHE/'browser'}"])
        try:
            page = browser.new_page(viewport={"width": 1280, "height": 832})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda req: network.append(req.url) if req.url.startswith("http") else None)
            verify(page, args.screenshots)
        finally:
            browser.close()
    assert not errors, errors
    assert not network, network
    print("No browser errors or external requests")


if __name__ == "__main__":
    main()
