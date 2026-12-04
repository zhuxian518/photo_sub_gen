# photo_sub_gen · Image Subtitle Generator

**Pick a local image, type a few lines of subtitles, composite and download a PNG — right in the browser Canvas.** A static web page with no backend and no build tooling.

[![License](https://img.shields.io/badge/license-Not_provided-lightgrey)](#license)
[![Online](https://img.shields.io/badge/Use_Online-Vercel-3B6D11)](https://photo-sub-gen.vercel.app)

English · [中文](README.md)

**Use online**: [photo-sub-gen.vercel.app](https://photo-sub-gen.vercel.app) · [Steps](#steps) · [Files & implementation](#files--implementation)

<p align="center">
  <img src="image.png" width="720" alt="Image subtitle generator interface">
</p>

## Steps

Open [index.html](index.html) or the [online version](https://photo-sub-gen.vercel.app). No npm, Python, API key or network dependency needed. You can also deploy the whole directory to any static host; the entry point is still `index.html`.

1. Click "Choose image" or drag one in. The file picker accepts JPG/JPEG/PNG; the script checks the image MIME type and rejects files over 10 MB.
2. Type the subtitles — each new line is one subtitle; blank lines are ignored. Long lines do not wrap to the canvas width; break them manually.
3. Adjust subtitle height (20–500 px), font size (12–300 px), text and stroke colors, font and weight. Setting and text updates have a short debounce.
4. Click "Generate subtitle image", then "Save image"; the download is named `<original>_subtitle.png`.

The first subtitle is drawn at the bottom of the original image; each subsequent one extends the canvas downward, reusing the image's bottom background band. With large font sizes the canvas may scale up proportionally, up to 3×, so the output size is not guaranteed to equal the original.

## Files & Implementation

| File | Role |
|---|---|
| [index.html](index.html) | Page controls; entry for script and styles |
| [style.css](style.css) | Responsive layout and visual styles |
| [script.js](script.js) | FileReader image loading, state, Canvas drawing, PNG export |
| [prd.md](prd.md) | Requirements and historical acceptance records; current behavior is defined by the page and script |

No server, account system or persistent database. No build, release scripts or automated test suite.

## Maintenance & Verification

After changes, check with an image you have the right to use: click and drag upload, the over-10-MB rejection prompt, single-line / multi-line / blank lines, every style control, re-selecting an image and PNG download. Open the exported image to verify subtitle order, size and appearance, and check the browser console. Check desktop and mobile layouts separately; the check marks in the historical PRD are not a current verification for all browsers.

Known limitations: fonts depend on what is installed locally and fall back if missing; transparent PNGs go through an opaque Canvas, so transparency is not guaranteed to survive; a small image with a very tall subtitle band, a very large image or very many subtitles may exceed Canvas/memory limits. If output is clipped, reduce the font size and break lines manually; if something goes wrong, retry with a smaller image and default settings. The original image and edit state are not preserved across refreshes.

## Data & Licensing

The current code only reads local files inside the browser — no image upload, analytics or external script requests; downloads are user-initiated clicks. The hosting platform's own access logs are separate. Verify your rights to the original image, text and fonts before publishing the result.

## License

The repository currently has no LICENSE file and does not provide a complete redistribution or commercial license; visible source code alone does not imply an open-source license.
