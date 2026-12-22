"""Use with a local preview server. Optional AXE_PATH, CHROMIUM, ARTIFACTS."""
import os, sys, json, pathlib
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4173/'
folder=pathlib.Path(os.environ.get('ARTIFACTS','/tmp'))
folder.mkdir(exist_ok=True,parents=True)
errors=[]
def inspect(page,step):
    width=page.viewport_size['width']
    if not page.evaluate('document.body.scrollWidth <= innerWidth+1'):
        errors.append((width,step,'overflow',page.evaluate('document.body.scrollWidth')))
    if os.getenv('AXE_PATH') and width in [375,1280]:
        if not page.evaluate('typeof axe!=="undefined"'):
            page.evaluate(pathlib.Path(os.environ['AXE_PATH']).read_text()+'\n;void 0')
        results=page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target[0]).slice(0,4)])""")
        if results:errors.append((width,step,results))
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for w in [320,375,390,430,768,1024,1280,1440,1920]:
        fr=w<1000
        c=browser.new_context(viewport={'width':w,'height':900},reduced_motion='reduce',has_touch=w<768)
        page=c.new_page()
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e: errors.append((w,'JS error',str(e))))
        page.goto(base)
        page.locator("dialog button").first.wait_for()
        inspect(page,'welcome')
        page.locator('dialog button').nth(int(fr)).focus()
        page.keyboard.press('Enter')
        page.locator('#notice').wait_for()
        assert page.evaluate("document.activeElement.tagName")=="H1"
        page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=12000)
        c.set_offline(True)
        page.reload()
        page.locator('#notice').wait_for()
        assert page.evaluate('document.documentElement.lang')==('fr' if fr else 'en')
        inspect(page,'home')
        if w in [375,1280]:
            page.screenshot(path=folder/f'home-{w}.png')
        traffic=[]
        page.on('request',lambda r:traffic.append(r.url))
        for i in [1,2,3,0]:
            page.locator('.presets button').nth(i).click()
            assert page.locator('.insight li').count()>0
        page.locator('#notice').fill('TestMarker. IBAN exposé mais carte bancaire non concernée. Passwords may have been exposed. Email address leaked.')
        page.locator('#start .primary').click()
        assert page.locator('.mention select').count()>=3
        assert 'EXPLICITLY_EXCLUDED' in page.locator('.mention select').evaluate_all("els=>els.map(x=>x.value)")
        page.locator('.mention summary').first.click()
        inspect(page,'review')
        page.locator('.personal input').fill('Anaïs')
        page.locator('.review .item input').nth(1).check()
        page.locator('.review .primary').click()
        assert 'Anaïs' in page.locator('h1').inner_text()
        page.locator('.task input').first.check()
        inspect(page,'results')
        if w in [375,1280]:
            page.evaluate('scrollTo(0,0)')
            page.screenshot(path=folder/f'plan-{w}.png')
        page.locator('[aria-controls=delivery]').click()
        page.locator('input[type=email]').fill('invalid')
        assert page.locator('#delivery .primary').is_disabled()
        page.locator('input[type=email]').fill('sample@example.org')
        assert page.locator('#delivery .primary').is_enabled()
        value=page.locator('#delivery textarea').input_value()
        assert 'TestMarker' not in value and 'Anaïs' not in value
        inspect(page,'sharing')
        if w in [375,1280]:
            page.pdf(path=folder/('plan-fr.pdf' if fr else 'plan-en.pdf'),format="A4",prefer_css_page_size=True)
        assert not traffic,traffic
        assert page.evaluate('Object.keys(localStorage)')==['afterleak.language']
        page.once('dialog',lambda dialog:dialog.accept())
        page.locator('footer button').click()
        assert not page.locator('#notice').input_value()
        page.locator('header button').click()
        page.locator('.planDemo button').click()
        assert 'Camille' in page.locator('h1').inner_text()
        page.once('dialog',lambda dialog:dialog.accept())
        page.locator('footer button').click()
        page.locator('#start .actions button').first.click()
        assert page.locator('.results .task').count()==4
        page.locator('footer button').click()
        page.locator('#start .actions button').nth(1).click()
        assert page.locator('.family select').count()>=35
        page.locator('.family summary').first.click()
        page.locator('.family select').first.select_option('POSSIBLE_EXPOSURE')
        page.locator('.review .primary').click()
        assert page.locator('.results').is_visible()
        assert not traffic,traffic
        c.close()
        print(w,'checked',flush=True)
    print(json.dumps(errors))
    assert not errors
