# Kyron Studio for vMix

Kyron Studio renders tickers and lower thirds as video files. Create the graphic in Kyron Studio, then load the exported file as a video input in vMix.

## The editor

![Kyron Studio desktop editor showing text settings and a LIVE ticker over a transparent preview](../assets/demo/kyron-studio-transparent-1600.webp)

The desktop interface has text, style and motion controls, a live preview, 15 designs, font import, artwork layers and video export. This is a capture of the English interface.

## See a ticker in motion

![Scrolling LIVE ticker rendered by Kyron Studio over footage of a ferry leaving harbour](../assets/demo/kyron-ticker-demo.gif)

The ticker is the app's own MOV export. The stock footage behind it stands in for your camera and shows where the strip sits in a production frame.

[Watch or download the MP4 preview](../assets/demo/kyron-ticker-demo.mp4) · [Download a transparent MOV sample](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/assets/demo/kyron-transparent-sample.mov)

The MOV sample is eight seconds long, 960 × 540 at 12 FPS, for a small download. It uses PNG frames with RGBA transparency. For a production export, choose your project's resolution and frame rate in Kyron Studio.

## Use the exported file in vMix

1. In Kyron Studio, enter your text and choose a design. Adjust font, colors, position and scrolling speed.
2. For a transparent overlay, export **MOV** with transparency enabled. For letters alone, enable **Text only**. Export **Full frame** to retain the graphic's placement within your production frame.
3. In vMix, choose **Add Input → Video** and select the exported file.
4. Enable **Loop** for continuous playback. Assign the video input to an overlay channel to place it over your camera or other background.
5. Preview the result before taking it live. Match the export dimensions and frame rate to the production, and check transparency on the installed vMix version and decoder.

vMix's [Video input documentation](https://www.vmix.com/help29/Video.html) lists supported video input types. The samples here were rendered and inspected on macOS. They have not been played in vMix in this verification. The GIF and MP4 preview have stock footage behind the ticker. The downloadable MOV keeps that area transparent.

## Choose an export

| Output | Background | Use |
| --- | --- | --- |
| MOV / PNG | Transparent | Lossless graphics and text overlays |
| MOV / ProRes 4444 | Transparent | Production and editing workflows, with larger files |
| MP4 / H.264 | Opaque | A complete graphic or screen with a solid background |
| WebM / VP9 | Transparent | Playback systems with compatible alpha decoding |

Kyron Studio supports Windows 10/11 x64 and macOS on Apple Silicon. The exported files can also be used in compatible playback and editing applications.

[Product page and current price](https://srdjankotarlic.github.io/protimer/kyron-studio/) · [Source code](https://github.com/srdjankotarlic/kyron-studio)
