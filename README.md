# Tokyo Xtreme Racer guide

[Open guide in English](https://inbacklog.github.io/Tokyo-Xtreme-Racer-Guide/en.html) · [Άνοιγμα στα Ελληνικά](https://inbacklog.github.io/Tokyo-Xtreme-Racer-Guide/el.html)

Find your next race in Tokyo Xtreme Racer (2025). The guide covers 51 bosses, 72 Wanderers and 53 teams, with separate requirements for appearing on the map and accepting a race. Check rewards, follow prerequisite wins and compare 162 cars, including 71 fixed builds and 6 guest DLC entries.

An unofficial community project, unaffiliated with Genki. Available in **English** and **Ελληνικά**.

## Start without installing anything

The [guide](https://inbacklog.github.io/Tokyo-Xtreme-Racer-Guide/) opens in English on first visit. Use the language switch at the top to change it. The site remembers this choice in the same browser when local storage is available. For offline use, extract the entire download, then open [index.html](index.html) for English or [el.html](el.html) for Greek. Keep the `txr-sync` folder next to both pages. Manual tracking works offline.

1. Pick **My Stage** and check off wins. Completed entries move to the bottom.
2. Select **Ready to race** for likely matches. **Needs checking** highlights unknown conditions. **Locked** lists missing prerequisites.
3. Open **Car tiers**, select a benchmark and click a model to compare. For tunable cars the selector changes Power Unit level. Custom cars retain their presets. Grades are estimates, and equal PS/t can still feel different on the road.

Choose **Link save** on the computer where you play. On Windows, paste `%LOCALAPPDATA%\TokyoXtremeRacer\Saved\SaveGames` into the file picker, open the numbered Steam profile folder and select `UserData_00.sav`. The browser reads the selected file locally, without uploading it.

- **Link for automatic updates** in supported browsers such as desktop Chrome or Edge checks the file every six seconds while the tab is visible and again when you return to the tab.
- **Load once** (or **Load UserData_00.sav**) reads a snapshot. Choose the file again to update it. If access to the game folder is restricted, use a copy.
- Reselect the file after refreshing or changing language. **Disconnect file** returns to the manual list.

## Γρήγορη εκκίνηση

Άνοιξε τη σελίδα στον browser ή το [el.html](el.html) από τον αποσυμπιεσμένο φάκελο. Στο PC πάτησε **Σύνδεση save**, διάλεξε αυτόματη ενημέρωση ή εφάπαξ φόρτωση και επίλεξε το **UserData_00.sav**. Το **Για κόντρα** δείχνει ποιοι πληρούν τους γνωστούς όρους. Μπορείς επίσης να ορίσεις χειροκίνητα το Stage και τις νίκες σου. Για ζωντανή ενημέρωση του κινητού από το PC, άνοιξε τον προαιρετικό τοπικό οδηγό **TXR-Guide.cmd** με Node.js 20+ και επίλεξε **Κινητό → Ενεργοποίηση QR** στο ίδιο έμπιστο Wi-Fi.

## Optional desktop helper for automatic discovery and phone pairing

Use Node.js 20 or newer. The project uses built-in modules and includes the QR encoder. No package install is required. On Windows double-click **TXR-Guide.cmd** or run the following in the project directory.

```sh
node start.cjs --open
```

Keep the terminal open. The guide runs at [127.0.0.1:41754](http://127.0.0.1:41754/). It checks the file about every six seconds while visible. Save in the game to update the guide. Stop the helper from save settings or press Ctrl+C in the terminal.

The helper selects the most recently modified Windows profile at startup and stays with that profile. To choose another profile, use a custom location such as a Proton save directory, or change the port, run a command like the following. Substitute the actual local path.

```sh
node start.cjs --save "path/to/UserData_00.sav" --port 41755 --open
```

The reader supports the known PC save format. A different game build or an incomplete write can leave some values unknown. The saved map is a snapshot from the last save. The game decides who actually spawns and accepts a challenge. Check the in-game Objectives and Perks if they differ from the guide.

### Phone

The desktop address only works on that computer. For the live view, connect both devices to the same trusted private network. On the PC, choose **Phone → Enable QR**, then scan the code. A new session gets a new link. If the phone cannot connect, check that both devices can communicate on that Wi-Fi and the PC permits the app on that private network. Keep the firewall enabled.

Phone access starts off. Sharing uses local HTTP, without encryption. Anyone on the network with the link can see your progress until sharing stops. Keep the link and QR private. Stop access from **Phone** on the PC. A publicly hosted static copy works separately on a phone with manual progress or a locally selected file.

### Privacy

- The guide reads saves without editing them. It never uploads the file. The optional helper holds a summary in memory and sends it only to the local guide and enabled phone sessions.
- Manual progress, settings and extra checkmarks are stored in browser storage when available. They are separate from save-derived wins. A different browser, origin, port or local file can have different notes.
- No analytics or externally hosted scripts. Source and support links open external services when followed. Avoid attaching real saves, session links or unredacted screenshots to issue reports.

## Feedback

Choose **Request a change** in the [guide](https://inbacklog.github.io/Tokyo-Xtreme-Racer-Guide/) to report a bug, suggest a correction or share an idea in English or Greek.

- Use the [GitHub issue form](https://github.com/inbacklog/Tokyo-Xtreme-Racer-Guide/issues/new?template=change-request.yml) to track your request or [check existing requests](https://github.com/inbacklog/Tokyo-Xtreme-Racer-Guide/issues).
- With a Discord account, use the invitation in the guide. Existing members can go straight to [#change-requests](https://discord.com/channels/1586337367948533763/1586337368879800433). No GitHub account is needed for Discord.

Feedback is public. Please keep saves, Steam IDs and pairing links private.

## Optional support

The ☕ button in the lower-right corner opens [Buy Me a Coffee](https://buymeacoffee.com/inbacklog) and Bitcoin Lightning options. Both QR images are bundled with the guide. All features are free.

## Development

The Discord invitation hides automatically at its expiry time. To renew it, update the `href` and UTC `data-expires` values on `#discordInvite` in `el.html`, regenerate the English page and publish a new build.

Run commands from this directory. The English page is generated from `el.html` and the translation pairs in `lang/`. Edit those sources, regenerate, and include the updated `index.html` in the same change.

```sh
node tools/localize.cjs
node tools/localize.cjs --check
node start.test.cjs
node txr-sync/vehicles.test.cjs
node txr-sync/tiers.test.cjs
node --test tests/public.test.cjs
node tools/build-site.cjs
```

With npm, the corresponding shortcuts are `npm run localize`, `npm test` and `npm run build`. Tests use synthetic inputs and loopback sockets. The build creates **dist/** with the English and Greek pages, an English alias at /en.html, two local reader scripts and two QR images. Publish only that directory for static hosting. Automatic discovery and phone pairing require running the helper locally.

## GitHub Pages

Use the directory containing this README as the repository root. Under **Settings → Pages**, choose **GitHub Actions** as the source. From **Actions → Publish guide to GitHub Pages**, run the workflow on the default branch. The workflow runs the tests, builds and deploys only `dist/`. Publication is manual. Pushing a commit alone does not publish a release.

The site works under a repository subpath. Use the HTTPS URL shown by the deployment for browser file access. Live browser updates work without the desktop helper. The hosted page cannot select a save on the visitor’s behalf or access the PC save from a separate phone.

## Data and credits

The guide includes a versioned sources section with references for individual unlocks and exceptions. Vehicle IDs, parameters and tuning data draw on [TXR25 Info](https://ddm999.github.io/txr25info/raw/) v1.3.0. Additional references include the [Steam community guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3575901475), [Japanese vehicle list](https://wikiwiki.jp/syutokou/車種) and [Custom car catalog](https://gamerch.com/tokyo-xtreme-racer/900452). Performance grades are guide estimates. Corrections are most useful with a game version, stage, rival or car ID, and the condition observed.

Game and vehicle names belong to their respective owners. The bundled QR encoder has its [own license](txr-sync/LICENSE-qrcode.txt).
