"""外部通信なしのブラウザ操作テスト。ChromiumとPlaywright導入環境で実行。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root = Path(__file__).resolve().parent
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"), headless=True, args=["--no-sandbox"])
    for width in (320,390,1280):
        context=browser.new_context(viewport={"width":width,"height":1000},offline=True,accept_downloads=True)
        page=context.new_page()
        requests=[]
        page.route("http**/*",lambda route: (requests.append(route.request.url),route.abort()))
        errors=[]
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto((root/"index.html").as_uri())
        assert page.locator("#preview-title").inner_text()=="架空の書店｜暮らしに合う一冊を"
        assert page.locator("#preview-heading").inner_text()=="表示イメージ"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.locator("#output").input_value().count("<title>")==1
        page.locator("#title").fill("</title><script>alert(1)</script>")
        assert page.locator("#preview-title").inner_text()=="</title><script>alert(1)</script>"
        assert page.locator("#output").input_value().find("&lt;script&gt;")>=0
        page.locator("#canonical").fill("javascript:alert(1)")
        assert page.locator("#download").is_disabled()
        page.locator("#sample").click()
        page.locator("#index").select_option("noindex")
        assert page.locator("#warnings").inner_text().find("掲載しない")>=0
        page.locator("#structured").uncheck()
        assert page.locator('button[data-copy="structured"]').is_disabled()
        page.locator("#sample").click()
        with page.expect_download() as info:
            page.locator("#download").click()
        assert info.value.suggested_filename=="seo-tags.html"
        assert "og:image" in info.value.path().read_text(encoding="utf-8")
        page.locator("#reset").click()
        assert page.locator("#download").is_disabled()
        page.locator("#sample").click()
        assert not requests and not errors,(requests,errors)
        print(f"{width}px: 表示・入力・安全対策・警告・構造化データ・保存・リセット・外部通信なし PASS")
        context.close()
    browser.close()
