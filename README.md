# SkinScope

A browser-based skincare guide with on-device photo analysis, product search and PDF reports.

[Live demo](https://skinscopea.netlify.app/)

## Run locally

Extract the whole folder and open index.html in current Chrome or Edge with WebGL enabled. No build or server needed. Allow camera access for live capture, or choose a JPEG, PNG or WebP. When hosting, use HTTPS for camera access. External care references and product searches require internet.

## Scope

The app runs locally. It does not save photos, identify individuals or send images to retailers. The portrait and skin illustrations are generated examples.

scan.js uses MediaPipe for landmarks only. It compares local color, contrast and dot density in small face regions. Thresholds are experimental, with no clinical validation or established accuracy. Skin tone, lighting, makeup, hair, normal texture and image resolution may cause false positives and missed signs. No scan can exclude disease. The twelve educational topics are user-selected. Product examples are search terms, with no guarantee of availability, efficacy or suitability. Care sources are linked in each guide.

## Bundled dependencies

Google MediaPipe Tasks Vision 0.10.22-rc.20250304 (Apache 2.0, vendor/LICENSE.txt). The CJS bundle is wrapped for browser use and the loader's crossOrigin attribute was removed for local file support. vendor/data0.js through vendor/data3.js encodes the SIMD WebAssembly binary and Google Face Landmarker float16 v1 as base64.
https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task

Manrope variable Latin font via Fontsource (SIL Open Font License, vendor/OFL.txt).


## Reports

Choose Download PDF after a scan. Select any concerns first to include relevant care notes and product links. The local report excludes the photo. The downloaded file contains personal observations, so store it privately. PDF generation uses pdf-lib 1.17.1 (MIT, vendor/pdf-lib-license.txt).
