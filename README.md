# The World in One Day — Thursday 3 December 2026

[![news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/ASEP9929/makefun-news-image-20261203-01/rank.svg)](https://make.fun/bounty/news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/ASEP9929/makefun-news-image-20261203-01/reward.svg)](https://make.fun/bounty/news-image-20261203)

Entry for [news-image-20261203](https://make.fun/bounty/news-image-20261203):
sum up 3 December's world news in one image.

`main.ts` (Node 22, standard library only, no network) draws the poster
deterministically — a 1024×1024 PNG with its own tiny 5×7 bitmap font —
and writes it to `/output/entry.png`.

## The day's six stories (Thursday 3 December 2026)

1. **Xi meets Kim in Beijing** — Kim Jong Un's first state visit to China;
   Xi pledges closer ties.
2. **UN: war crimes in Lebanon** — a UN probe finds reasonable grounds to
   believe Israel may have committed war crimes in Lebanon.
3. **224 dead as boat capsizes** — a migrant boat sinks off Mauritania;
   at least 224 reported dead.
4. **Russian strikes hit Kyiv** — 24 killed in missile and drone attacks;
   the German embassy damaged.
5. **India passes delimitation bills** — the Lok Sabha votes 363 to 166.
6. **6.8 quake rattles Mexico** — a strong tremor in southern Mexico,
   felt in Mexico City.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Both runs write byte-identical PNGs (1024×1024, under 1 MiB).
