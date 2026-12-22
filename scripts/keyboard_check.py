"""Keyboard and reduced motion smoke check against local production preview."""
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox'])
    for width in [320,640,1280]:
        page=browser.new_page(viewport={'width':width,'height':650}, reduced_motion='reduce')
        page.goto(sys.argv[1])
        page.set_default_timeout(4500)
        page.locator("dialog").wait_for()
        def tab_to(selector):
            for _ in range(90):
                if page.evaluate('(s)=>document.activeElement.matches(s)',selector):
                    return
                page.keyboard.press("Tab")
            raise AssertionError(selector)
        tab_to("dialog button")
        page.keyboard.press("Enter")
        page.locator("#notice").wait_for()
        tab_to("#notice")
        page.keyboard.insert_text("Passwords were exposed, but not the IBAN.")
        tab_to("#start .primary")
        page.keyboard.press("Enter")
        page.locator(".review").wait_for()
        tab_to(".scope select")
        page.keyboard.press("Home")
        page.keyboard.press("ArrowDown")
        tab_to(".review .primary")
        page.keyboard.press("Enter")
        page.locator(".results").wait_for()
        tab_to(".task input")
        page.keyboard.press("Space")
        assert page.locator(".task input").first.is_checked()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        print(width,'keyboard pass')
