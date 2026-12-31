---
name: verify
description: Prove a change to the personal site works before saying it is done. Use after any edit to a page, the stylesheet or the script, before pushing and again once GitHub Pages has published.
---

# Verify a change to kholikova.github.io

## Before pushing

1. Serve the folder (`python3 -m http.server 8000`) and open every page that changed,
   plus the home page, at laptop width and at phone width (about 390px). Nothing
   scrolls sideways; nothing overlaps.
2. Every internal link and asset on the changed pages answers 200:
   `grep -oh 'href="/[^"#]*"\|src="/[^"]*"' *.html */index.html | sort -u`, then fetch
   each from the local server.
3. The browser console shows no errors. The page still reads with JavaScript off and
   with reduced motion on.
4. Each changed page has its own `<title>`, description and `og:url`.
5. The diff adds no raw colour codes, no outside scripts or fonts, and nothing private.
6. Take pictures of the changed pages (laptop and phone) for Abdulloh.

## After pushing

GitHub Pages publishes within a few minutes. Fetch the changed page from
https://kholikova.github.io and confirm the new text or markup is in it. An unknown
address must still show the 404 page.

## Say what was not verified

Name anything that could not be checked and why, one line each.
