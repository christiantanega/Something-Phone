from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).parent
shots = root / ".impeccable/review"
shots.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(reduced_motion="reduce")
    for width, height in [(1440, 900), (1024, 768), (768, 1024), (600, 760), (390, 844), (320, 650)]:
        page.set_viewport_size({"width": width, "height": height})
        page.goto((root / "index.html").as_uri())
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        if width in (1440, 390):
            name = "desktop" if width == 1440 else "mobile"
            page.screenshot(path=shots / f"{name}.png", full_page=True)
        page.locator('#overview [data-tone=silver]').click()
        page.get_by_role("link", name="Build yours").click()
        page.get_by_role("button", name="512 GB").click()
        assert page.locator("output").inner_text().splitlines() == ["$899", "Frost Silver · 512 GB"]
        assert page.locator("main section").count() == 1
        page.go_back()
        assert page.locator("#overview [data-tone=silver]").get_attribute("aria-pressed") == "true"
        if page.locator(".toggle").is_visible():
            page.locator(".toggle").click()
        page.locator("nav a[href='design.html']").click()
        page.get_by_text("Message", exact=True).click()
        assert "double flash" in page.locator(".caption").inner_text()
        wave = page.get_by_role("slider", name="Synth wave position")
        wave.press("ArrowRight")
        assert wave.input_value() == "51"
        if page.locator(".toggle").is_visible():
            page.locator(".toggle").click()
        page.locator("nav a[href='explore.html']").click()
        viewer = page.locator(".viewer")
        wave.press("ArrowLeft")
        assert wave.input_value() == "49"
        page.get_by_role("button", name="Front", exact=True).click()
        assert "180deg" in page.locator(".handset").evaluate("el => el.style.transform")
        viewer.press("ArrowRight")
        assert "200deg" in page.locator(".handset").evaluate("el => el.style.transform")
        page.locator("#explore [data-tone=black]").click()
        page.get_by_role("button", name="Reset view").click()
        assert page.locator("[data-yaw='28']").get_attribute("aria-pressed") == "true"
        page.locator("header a[href='configure.html']").click()
        assert page.locator("output").inner_text().splitlines() == ["$899", "Carbon Black · 512 GB"]
        if page.locator(".toggle").is_visible():
            page.locator(".toggle").click()
        page.locator("nav a[href='specs.html']").click()
        assert page.locator("nav [aria-current=page]").inner_text() == "Tech specs"
    power = page.locator("#specs dl div").filter(has_text="Power")
    for preference in ("reduce", "no-preference"):
        page.emulate_media(reduced_motion=preference)
        page.goto((root / "specs.html").as_uri())
        power.evaluate("row => row.scrollIntoView({behavior:'instant', block:'center'})")
        page.wait_for_selector("#specs .playing .charge", state="attached")
        effects = power.evaluate("row => row.getAnimations({subtree:true}).map(a => a.animationName)")
        assert bool(effects) == (preference == "no-preference"), effects
    page.set_viewport_size({"width": 1280, "height": 800})
    page.goto((root / "index.html").as_uri())
    page.add_init_script("""requestAnimationFrame(function checkReveal() {
        if (!document.querySelector('main')) return requestAnimationFrame(checkReveal);
        window.coveredAtStart = getComputedStyle(document.body, '::before').content !== 'none'
            && getComputedStyle(document.body, '::after').content !== 'none';
    })""")
    def select_tab(name):
        box = page.locator(f'nav a[href="{name}.html"]').bounding_box()
        page.mouse.click(box["x"] + 12, box["y"] + 12)

    select_tab("design")
    page.wait_for_url("**/design.html", timeout=5000)
    page.wait_for_function("document.getAnimations().some(a => a.animationName === 'split')", timeout=3000)
    page.wait_for_function("window.coveredAtStart !== undefined")
    assert page.evaluate("window.coveredAtStart")
    select_tab("explore")
    select_tab("specs")
    page.wait_for_url("**/specs.html", timeout=5000)
    page.wait_for_function("document.getAnimations().some(a => a.animationName === 'split')", timeout=3000)
    page.wait_for_function("!document.getAnimations().some(a => a.animationName === 'split')", timeout=3000)
    page.go_back()
    assert page.url.endswith("/design.html")
    browser.close()
