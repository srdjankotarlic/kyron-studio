# Kyron Studio: news ticker and lower third maker for OBS and vMix

**Create scrolling news tickers, crawls and transparent lower thirds as looping video files on Windows and Mac. Export WebM VP9 or MOV ProRes 4444 with an alpha channel, or MP4 H.264, from 720p to 4K. Add the video to OBS Studio as a Media Source, to vMix as a video input, or drop it into Resolume, Premiere or DaVinci Resolve.**

By **[Srdjan Kotarlic](https://github.com/srdjankotarlic)**, independent developer of live-production tools.

**[Buy Kyron Studio on itch.io · $5 minimum](https://srdjankotarlic.itch.io/kyron-studio)** · [GitHub purchase · $5](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=697312) · [Srpski](https://srdjankotarlic.github.io/protimer/kyron-studio/sr/) · [Serbian documentation](docs/README.sr.md)

[![Kyron Studio on Product Hunt](https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1346241&theme=dark)](https://www.producthunt.com/posts/kyron-studio?utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-kyron-studio)

Type your text, add a logo or client artwork, and export a looping video for a live show, venue screen or edit. Choose WebM or MOV for transparency and MP4 for an opaque overlay. Rendering runs offline after installation.

## See Kyron Studio

![LIVE and Sports tickers made in Kyron Studio, shown over a sample background](assets/demo/kyron-live-and-sports-tickers.gif)

**[Watch the 28-second demo (MP4)](assets/demo/kyron-studio-demo-1080p.mp4)** · [Try the transparent MOV sample](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/assets/demo/kyron-transparent-sample.mov) · [Using Kyron Studio with vMix](docs/VMIX.md)

[Check a ticker over your own footage in 12 seconds · English / Deutsch](docs/alpha-check/)

![Kyron Studio desktop interface with text controls, live preview and ticker designs](assets/demo/kyron-studio-interface.png)

![Sports ticker exported from Kyron Studio over a sample background](assets/demo/kyron-sports-ticker.png)

![Animated LIVE ticker over a sample production background](assets/demo/kyron-ticker-demo.gif)

The demos show the app's own exports over sample backgrounds. WebM and MOV exports keep the transparent area for compositing.

### Get it

**[Buy Kyron Studio on itch.io · $5 once](https://srdjankotarlic.itch.io/kyron-studio)** · Windows 10/11 and Apple Silicon Mac · no subscription · instant download after payment

## What people use Kyron Studio for

- **Livestream news ticker:** a scrolling headline or sponsor crawl along the bottom of an OBS or vMix stream.
- **Transparent lower thirds:** speaker names and titles for conferences, church services, podcasts and webinars, with your logo.
- **Breaking news and sports bars:** ready-made Breaking, News, Sports and Business designs you can edit.
- **Venue and LED screens:** a looping text crawl for lobbies, stages and event signage.
- **Video edits:** a transparent MOV overlay for Premiere, DaVinci Resolve or Final Cut.

## Purchase and install

**[Get the installers on itch.io from $5](https://srdjankotarlic.itch.io/kyron-studio)** without a GitHub account. After payment, use the download page or the link in your receipt. Choose Windows Setup or the Apple Silicon Mac ZIP. You only need to buy once.

**If you prefer GitHub Sponsors**

1. Open the [Kyron Studio purchase page](https://srdjankotarlic.github.io/protimer/kyron-studio/) for current pricing and checkout.
2. Accept the installation invitation using the same personal GitHub account used to buy.
3. Open the download page from the purchase page and select your installer.

| System | Installer |
| --- | --- |
| Windows 10/11 x64 | Run `Kyron-Studio-Windows-Setup.exe`. |
| macOS 13+ on Apple Silicon | Extract the Mac ZIP from your store and move the app to Applications. |

The app starts in English. Choose **Srpski** from the language menu to switch. Your preference is saved and your ticker text stays as entered.

The video engine is included. Check the downloads against `SHA256SUMS.txt`. The Windows installer is unsigned and the Mac app is ad-hoc signed and not notarized.

## Features

- Scrolling left/right or a static ticker, with a live preview and complete text cycles.
- Font size, bold and uppercase, text/bar/accent colors, opacity and corner radius.
- **15 editable designs**, from LIVE and breaking news to sports, glass, gradients and text only.
- Import client **PNG, JPG, WebP and self-contained SVG** artwork, logos and images.
- Up to 12 image layers: drag, resize, position, change opacity, fit/crop and stacking order.
- Save up to 12 personal designs; projects embed their images for use on another computer.
- Optional fixed label with editable wording, letter case, color and shape. Ticker height, frame position and margins.
- **Text only** mode: letters over a fully transparent background, without the bar or label.
- Import **TTF, OTF, WOFF and WOFF2** fonts into the app's private font library.
- WebM VP9, MOV PNG or ProRes 4444, and MP4 H.264 output.
- Smaller file, balanced and highest quality settings; strip-only or full-frame export.
- 720p, 1080p, 1440p, 4K or custom dimensions; 25/30/50/60 FPS.
- Save/open JSON projects on either platform. Imported fonts persist after restart.
- Offline operation, native save dialogs, progress and export cancellation.

## Make your first ticker

1. Enter your text in **Text**. Line breaks become bullet separators.
2. Adjust **Style** and **Motion**, or choose a preset.
3. For transparent letters only, enable **Text only — fully transparent background**.
4. Choose **Smaller file** and **Ticker strip only** to reduce file size.
5. Click **Save WebM**, **Save MOV** or **Save MP4** and choose a folder. The save dialog starts at your Desktop. Wait for the export to finish.

| Format | Transparency | Best use |
| --- | --- | --- |
| WebM / VP9 | Yes | Small transparent overlays for OBS; encoding can take longer. |
| MOV / PNG | Yes | Lossless graphics with alpha, smaller than ProRes for typical tickers. |
| MOV / ProRes 4444 | Yes | Editing workflows; available under Highest quality and produces large files. |
| MP4 / H.264 | No | Small video with an opaque background. Disabled in Text only mode. |

File size depends on text length, duration, dimensions, frame rate and content.
Compression keeps the whole text cycle. A very long line at a large font size may
exceed the 32760-pixel text texture limit; reduce the font size or shorten the text
if prompted.

## Client artwork and your own designs

Under **Your graphics and images**, choose **Import ticker artwork** for a client’s
background or **Add logo or image** for a separate element. A wide background
adjusts the strip height; a taller image starts in full-frame mode. Imported SVGs
are rasterized once into local PNG images, including their transparency.

Select a layer, then drag it in the preview or edit its X/Y, width/height and
opacity. Choose coordinates relative to the **ticker strip** or the **full frame**,
place the image behind/above the text, and choose fit, crop or stretch. For images
outside the strip, export **Full frame**. **Text position on artwork** sets the
text area independently of the images.

The 15 designs include text only, Studio, Live, News, Breaking, Sports, Business,
Rounded, Glass, Outline, Gradient, Diagonal, Double stripe, Neon and Minimal.
Edit colors and shapes under **Style**, and edit the leading label in **Text**.
Use **Save my design** to reuse your layout and chosen font without replacing the
ticker text. Designs saved before 2.0.1 remain usable; save them again once to
record their font.
The prominent **Text only · no graphics** switch hides every artwork layer while
keeping its settings, and exports only letters over transparent pixels.

Image inputs: static PNG, JPG/JPEG, WebP and self-contained SVG, up to 20 MB per
source. SVG cannot load external files or run scripts. Images are normalized to
PNG, up to 4096 px per side and 8 MB each. The local library holds 64 images / 64 MB.
A project has up to 12 layers and embeds the referenced images (up to 64 MB per
JSON project). Original client files are never modified. Older app versions can
read legacy projects but cannot reproduce these new image/design features.

## Use it in OBS Studio

1. Open **Sources → + → Media Source**.
2. Enable **Local File** and select your exported video.
3. Enable **Loop**. Optionally enable **Restart playback when source becomes active**.
4. Place the source above cameras and other content, and position it at the bottom.
5. Use **Add Existing** to reuse the same Media Source in another scene.

This app produces media files. You do not need a Browser Source or a hosted web page.

## Fonts and portable projects

In **Text**, click **Add fonts…** and choose one or more font files. They appear
with the **Your font** label and remain available after restart. Limits: 32 fonts,
10 MB per font and 40 MB in total. Importing a font does not install it system-wide.

On another computer, import the same original font before opening its project.
A missing font falls back to Arial with a notice. Exported videos already contain
the rendered letters and do not require the font on the OBS playback computer.

Save/open projects with **Ctrl+S / Ctrl+O** on Windows or **⌘S / ⌘O** on macOS.
Projects are compatible across platforms, including older Kajron Studio projects.
Projects embed their used graphics, but do not embed font files. No user graphics,
fonts or projects are shipped in releases.

## Frequently asked questions

### How do I add a scrolling ticker to OBS?
Export a WebM or MOV ticker from Kyron Studio, then in OBS add a **Media Source**, choose the file and turn on **Loop**. The transparent background keeps your scene visible behind the text. No browser source, web server or plugin is needed.

### How do I use a lower third in vMix?
Add the exported MOV or WebM file as a video input in vMix, set it to loop, and place it as an overlay over your program.

### Which format keeps transparency?
WebM VP9 and MOV (PNG or ProRes 4444) keep an alpha channel. MP4 H.264 has no transparency and is best for an opaque bar.

### Does it need the internet?
No. Kyron Studio renders videos offline after installation.

### Can I use my own fonts and logos?
Yes. Import TTF, OTF, WOFF or WOFF2 fonts and PNG, JPG, WebP or SVG logos, with up to 12 image layers.

## More tools for live production

[StageDeck](https://github.com/srdjankotarlic/stagedeck) ($3 PowerPoint and PDF cue desk for live events) · [ProTimer](https://github.com/srdjankotarlic/protimer) (stage timer) · [PPTBridge SK](https://github.com/srdjankotarlic/pptbridge-sk-obs) (PowerPoint and PDF slides in OBS) · [Stream Deck Mega Pack](https://github.com/srdjankotarlic/stream-deck-mega-pack)

## Source, build and verification

Application code: **MIT**. The separate encoder and bundled runtime retain their
own licenses. See [third party notices](THIRD_PARTY_NOTICES.md),
[build instructions](docs/BUILD.md) and [validation notes](docs/VALIDATION.md).
Exact encoder source archives and build recipes accompany the binary downloads.

Found a problem? [Open an issue](https://github.com/srdjankotarlic/kyron-studio/issues)
with your OS, app version, export format and steps to reproduce it. Please use
sample text rather than private projects.

Search terms: OBS Studio ticker generator, news ticker, chyron, lower thirds,
transparent video overlay, scrolling text, livestream graphics, kajron generator,
generator kajrona, srpski, English, Windows, macOS, offline.
