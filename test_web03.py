"""
Автоматични тестове на WEB-03 (62 проверки по изискванията на заданието).

Стартиране:
    pip install playwright
    python -m playwright install chromium
    python test_web03.py                      # проверява онлайн версията
    python test_web03.py http://localhost:8000/   # или локален сървър
"""
import asyncio, sys
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://yusein194.github.io/defile-mladoto-vino/"
results = []


def check(name, ok, info=""):
    results.append(("OK " if ok else "FAIL") + f" | {name}" + (f" ({info})" if info else ""))


async def count(pg):
    return await pg.text_content("#result-count")


async def visible(pg, sel):
    return await pg.is_visible(sel)


async def desktop(p):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={"width": 1280, "height": 800})
    pg = await ctx.new_page()
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    resp = await pg.goto(URL, wait_until="networkidle")
    await pg.wait_for_timeout(1500)
    check("Сайтът се отваря (HTTP 200)", resp.status == 200, str(resp.status))
    check("Начално състояние: 19 локации, 67 участници", await count(pg) == "19 локации · 67 участници", await count(pg))
    markers = await pg.locator(".leaflet-marker-icon").count()
    check("Картата е заредена с 19 пина", markers == 19, str(markers))
    tiles = await pg.locator(".leaflet-tile-loaded").count()
    check("Плочките на картата (OpenStreetMap) се зареждат", tiles > 0, f"{tiles} плочки")
    check("Списъкът има 19 локации", await pg.locator(".location-btn").count() == 19)
    logo_w = await pg.evaluate("document.querySelector('.brand-logo img').naturalWidth")
    check("Логото на фестивала се зарежда", logo_w > 0, f"{logo_w}px")
    alt = await pg.get_attribute(".brand-logo img", "alt")
    check("Логото има текстово описание (alt) за екранни четци", bool(alt), alt)

    # Търсене
    await pg.fill("#search", "Тополово"); await pg.wait_for_timeout(500)
    check("Търсене „Тополово“ → 1 локация, 1 участник", await count(pg) == "1 локация · 1 участник", await count(pg))
    check("Бутон „Изчисти“ се показва при търсене", await visible(pg, "#clear"))
    await pg.fill("#search", "topolovo"); await pg.wait_for_timeout(300)
    check("Търсене на латиница (англ. име) работи", await count(pg) == "1 локация · 1 участник", await count(pg))
    await pg.fill("#search", "Черноземски"); await pg.wait_for_timeout(300)
    check("Търсене по име на къща → всички 6 участници", await count(pg) == "1 локация · 6 участници", await count(pg))

    # Празен резултат
    await pg.fill("#search", "Мерло"); await pg.wait_for_timeout(300)
    check("Празен резултат: съобщение „Няма намерени резултати“", await visible(pg, "#empty"))
    check("Празен резултат: всички пинове скрити", await pg.locator(".leaflet-marker-icon").count() == 0)
    await pg.click("#empty-clear"); await pg.wait_for_timeout(300)
    check("„Изчисти търсенето“ връща началното състояние", await count(pg) == "19 локации · 67 участници")
    check("Фокусът се връща в търсачката", await pg.evaluate("document.activeElement.id") == "search")

    # Филтри
    exp = {"wine": "19 локации · 50 участници", "food": "15 локации · 17 участници", "new": "7 локации · 14 участници"}
    for f, e in exp.items():
        await pg.click(f'[data-filter="{f}"]'); await pg.wait_for_timeout(300)
        check(f"Филтър {f} → {e}", await count(pg) == e, await count(pg))
        pressed = await pg.get_attribute(f'[data-filter="{f}"]', "aria-pressed")
        check(f"Филтър {f} е маркиран като активен", pressed == "true")
    n = await pg.locator(".leaflet-marker-icon").count()
    check("Картата показва само 7 пина при „Нови участници“", n == 7, str(n))
    await pg.click("#clear"); await pg.wait_for_timeout(300)
    check("„✕ Изчисти“ нулира и филтъра", await count(pg) == "19 локации · 67 участници")

    # Комбиниране: търсене + филтър
    await pg.click('[data-filter="food"]'); await pg.fill("#search", "Черноземски"); await pg.wait_for_timeout(300)
    check("Търсене + филтър „Храна“ се комбинират", await count(pg) == "1 локация · 1 участник", await count(pg))
    await pg.click("#clear"); await pg.wait_for_timeout(300)

    # Отваряне от списъка
    await pg.locator(".location-btn").nth(10).click(); await pg.wait_for_timeout(800)
    title = await pg.text_content("#detail-title")
    check("Клик в списъка отваря детайл", await visible(pg, "#detail-view"), title)
    parts = await pg.locator("#detail-list .participant").count()
    check("Детайлът показва участниците (Етнографски музей: 5)", parts == 5, str(parts))
    meta = await pg.text_content("#detail-meta")
    check("Детайлът показва информация за обекта", "Старият град" in meta, meta)
    addr = await pg.text_content("#detail-address")
    check("Детайлът показва адреса на сградата", "Д-р Стоян Чомаков" in addr, addr)
    href = await pg.get_attribute("#directions", "href")
    check("Бутон „Упътване“ води към Google Maps с координатите", href.startswith("https://www.google.com/maps/dir/") and "42.14999" in href, href)
    check("„Упътване“ се отваря в нов прозорец", await pg.get_attribute("#directions", "target") == "_blank")
    no_addr = await pg.evaluate("LOCATIONS.filter(l => !l.address).length")
    check("Всички 19 локации имат адрес", no_addr == 0, str(no_addr))
    sel = await pg.locator(".marker.is-selected").count()
    check("Избраната локация се отличава на картата", sel == 1)

    # Филтър от детайл → списък (поправката)
    await pg.click('[data-filter="wine"]'); await pg.wait_for_timeout(300)
    check("Филтър, натиснат от детайл, връща към списъка", await visible(pg, "#list-view") and not await visible(pg, "#detail-view"))
    await pg.click('[data-filter="all"]')

    # Клик по пин
    await pg.click('.leaflet-marker-icon[title="Къща „Бирдас“"]'); await pg.wait_for_timeout(800)
    check("Клик върху пин отваря детайла", (await pg.text_content("#detail-title")).startswith("6."), await pg.text_content("#detail-title"))

    # Гласуване
    btns = pg.locator("[data-vote]")
    check("Бутони „Гласувай“ има само при винарните", await btns.count() == 2, str(await btns.count()))
    await btns.nth(0).click(); await pg.wait_for_timeout(300)
    check("Гласуване: бутонът става „Вашият глас“", "Вашият глас" in await btns.nth(0).text_content())
    await btns.nth(1).click(); await pg.wait_for_timeout(300)
    check("Гласът се мести към друго вино (само 1 глас)",
          "Вашият глас" in await btns.nth(1).text_content() and "Гласувай" in await btns.nth(0).text_content())
    await pg.click("#open-ranking"); await pg.wait_for_timeout(400)
    items = await pg.locator("#ranking-list li").count()
    check("Класацията показва 1 вино с 1 глас", items == 1, await pg.text_content("#ranking-list"))
    await pg.reload(wait_until="networkidle"); await pg.wait_for_timeout(1000)
    await pg.click("#open-ranking"); await pg.wait_for_timeout(300)
    check("Гласът се запазва след презареждане", await pg.locator("#ranking-list li").count() == 1)
    await pg.click("#ranking-back")
    await pg.click('.leaflet-marker-icon[title="Къща „Бирдас“"]'); await pg.wait_for_timeout(500)
    await pg.locator("[data-vote]").nth(1).click(); await pg.wait_for_timeout(300)
    await pg.click("#open-ranking"); await pg.wait_for_timeout(300)
    check("Повторен клик отменя гласа; класацията показва празно състояние",
          await pg.locator("#ranking-list li").count() == 0 and await visible(pg, "#ranking-empty"))

    # Клавиатура
    await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
    check("Esc връща към списъка", await visible(pg, "#list-view"))
    await pg.focus(".location-btn >> nth=2"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(500)
    check("Tab/Enter: локация се отваря с клавиатура", await visible(pg, "#detail-view"))
    check("Фокусът отива на заглавието на детайла", await pg.evaluate("document.activeElement.id") == "detail-title")
    await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
    check("След Esc фокусът се връща на същата локация",
          await pg.evaluate("document.activeElement.dataset.id") == "3")
    await pg.focus('.leaflet-marker-icon[title="Балабанова къща"]'); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(500)
    check("Пиновете могат да се изберат с клавиатура", (await pg.text_content("#detail-title")).startswith("12."))

    check("Няма JavaScript грешки в конзолата", not errors, "; ".join(errors)[:200])
    await b.close()


async def mobile(p):
    b = await p.chromium.launch()
    for w, h in [(390, 844), (360, 740), (768, 1024)]:
        ctx = await b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 700)
        pg = await ctx.new_page()
        await pg.goto(URL, wait_until="networkidle"); await pg.wait_for_timeout(1000)
        sw = await pg.evaluate("document.documentElement.scrollWidth")
        check(f"Ширина {w}px: няма хоризонтално излизане", sw <= w, f"scrollWidth {sw}")
        mh = await pg.evaluate("document.getElementById('map').getBoundingClientRect().height")
        check(f"Ширина {w}px: картата е видима", mh > 200, f"{int(mh)}px")
        await pg.locator(".location-btn").nth(0).click(); await pg.wait_for_timeout(600)
        check(f"Ширина {w}px: детайлът се отваря", await pg.is_visible("#detail-view"))
        await ctx.close()
    await b.close()


async def offline_map(p):
    b = await p.chromium.launch()
    pg = await b.new_page()
    await pg.route("**/unpkg.com/**", lambda r: r.abort())
    await pg.goto(URL, wait_until="load"); await pg.wait_for_timeout(800)
    msg = await pg.text_content("#map")
    check("Без библиотеката за карта: показва съобщение", "не можа да се зареди" in msg)
    check("Без карта списъкът и търсенето пак работят", await pg.locator(".location-btn").count() == 19)
    await b.close()


async def files(p):
    b = await p.chromium.launch()
    pg = await b.new_page()
    for f in ["README.md", "data.js", "app.js", "style.css", "logo-dmv.png"]:
        r = await pg.goto(URL + f)
        check(f"Файлът {f} е публикуван", r.status == 200)
    await b.close()


async def main():
    async with async_playwright() as p:
        await desktop(p)
        await mobile(p)
        await offline_map(p)
        await files(p)
    print("\n".join(results))
    ok = sum(r.startswith("OK") for r in results)
    print(f"\nОБЩО: {ok}/{len(results)} успешни")
    sys.exit(0 if ok == len(results) else 1)

asyncio.run(main())
