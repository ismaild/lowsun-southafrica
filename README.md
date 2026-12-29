# Low Sun - South Africa

What is counted: visits, game starts, game finishes, which run, and whether the player beat Decio (with the time).
No names, cookies or visitor numbers are kept.

## Cloudflare (hosts the game and the stats together)

You need a free Cloudflare account and Node.js 22 or newer (nodejs.org).

1. Open a terminal in this folder and run:

       npm install
       npx wrangler login
       npm run deploy

   The first deploy makes the database (low-sun-events) and prints the game's address, such as https://low-sun.YOURNAME.workers.dev

2. Choose the password for the stats page. It is typed in the terminal and kept by Cloudflare:

       npm run password

3. Open the game's address with /stats on the end, and enter that password.
   Tick "Don't count me" there if your own rides should stay out of the numbers (once in each browser you use).

To use your own domain: Cloudflare dashboard > Workers & Pages > low-sun > Settings > Domains & Routes.
To change the game later: change the files in public/, then run `npm run deploy` again. The numbers stay.

If the deploy says the database is missing, run `npx wrangler d1 create low-sun-events`, add the database_id it prints
to "d1_databases" in wrangler.jsonc, and deploy again.

## GitHub Pages (the game there, the stats still on Cloudflare)

GitHub Pages can only show files, so it can't store the numbers. The Cloudflare part above still collects them.

1. Do the Cloudflare steps first.
2. In public/stats.js, set COLLECTOR to the Cloudflare address.
3. In wrangler.jsonc, set ALLOWED_ORIGINS to your GitHub Pages address without a path, such as https://YOURNAME.github.io, and run `npm run deploy`.
4. Publish what is inside public/ on GitHub Pages. The stats page stays at the Cloudflare address, with /stats on the end.

Each course loads about 80 to 95 MB, so check GitHub Pages' monthly traffic limit before sharing the link widely.

## What counts as what

- Visit: the game is opened in a tab. Going back to choose another course is not another visit.
- Start: the player takes over the rider, or starts over. The rides the game shows by itself are not counted.
- Finish: the player crosses the finish line. A crash is a start without a finish.
- Win: the player finished ahead of Decio.

Events come from the players' browsers, so somebody determined could send false ones.
