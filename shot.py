#!/usr/bin/env python3
"""Render the ScamLens demo in headless Chromium and capture real screenshots
for the Devpost submission. Run: /tmp/pw-venv/bin/python shot.py"""
from playwright.sync_api import sync_playwright
from pathlib import Path

ROOT = Path(__file__).parent
URL = (ROOT / "index.html").as_uri()

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1280, "height": 900})
    page.goto(URL)
    page.wait_for_timeout(800)
    page.screenshot(path=str(ROOT / "screenshots" / "01-home.png"))
    # Scam example
    page.click("text=Prize scam")
    page.wait_for_timeout(600)
    page.screenshot(path=str(ROOT / "screenshots" / "02-prize-scam-result.png"))
    # Legit example
    page.click("#clear")
    page.click("text=Real bank alert")
    page.wait_for_timeout(600)
    page.screenshot(path=str(ROOT / "screenshots" / "03-legit-result.png"))
    # Self-test
    page.click("#selftest")
    page.wait_for_timeout(400)
    page.evaluate("document.querySelector('#selftest-out').scrollIntoView()")
    page.wait_for_timeout(300)
    page.screenshot(path=str(ROOT / "screenshots" / "04-self-test.png"))
    b.close()
print("screenshots done")
