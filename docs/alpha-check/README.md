# Does the ticker have a black background?

[Watch the 12-second comparison in English](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/docs/alpha-check/alpha-en.mp4) · [Video auf Deutsch](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/docs/alpha-check/alpha-de.mp4) · [Download the free test MOV](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/assets/demo/kyron-transparent-sample.mov)

The two MP4s demonstrate the result. Use the **MOV** for the test. Both examples use the same ticker exported from Kyron Studio. In A, the ticker was flattened onto black before compositing. In B, the original alpha channel lets the stripes move behind the text.

## Try it on your own footage

1. Put a bright shot on the lower track. Place the sample MOV on the track above it. In OBS, add the file as a Media Source above your camera.
2. Watch the space **above** the moving text. The white text strip and red LIVE label are part of the design. Your shot should show through the space around them.
3. Switch between a white and a black background. If a solid rectangle surrounds the strip, check whether the player or editor is using the alpha channel. A thin fringe is a reason to check straight versus premultiplied alpha.
4. Put two copies of the MOV end to end. Look for a pause or jump where the clips meet. Do this once at normal speed and once frame by frame.

The test file is an eight-second MOV with 96 PNG frames at 960 × 540. To make your own graphic in [Kyron Studio on itch.io](https://srdjankotarlic.itch.io/kyron-studio?utm_source=github&utm_medium=tutorial&utm_campaign=alpha_check_en), choose MOV with PNG or ProRes 4444, or WebM with VP9. The H.264 MP4 export is opaque.

## Hat die Laufschrift einen schwarzen Hintergrund?

Nimm für die Probe die [kostenlose MOV-Datei](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/assets/demo/kyron-transparent-sample.mov). Das [deutsche MP4-Video](https://raw.githubusercontent.com/srdjankotarlic/kyron-studio/main/docs/alpha-check/alpha-de.mp4) zeigt den Vergleich. Bei A wurde die Laufschrift auf Schwarz gerendert. Bei B bleibt der Alphakanal erhalten.

1. Lege eine helle Aufnahme auf die untere Videospur und die MOV-Datei darüber. In OBS fügst du die Datei als Medienquelle über der Kamera ein.
2. Schau auf den Bereich **über** der Laufschrift. Der weiße Streifen und das rote LIVE-Feld gehören zur Grafik. Im freien Bereich muss dein Kamerabild zu sehen sein.
3. Wechsle zwischen weißem und schwarzem Hintergrund. Bei einem Rechteck um die Grafik prüfst du, ob die Software den Alphakanal auswertet. Bei feinen Säumen prüfst du die Interpretation des Alphakanals (direkt oder vormultipliziert).
4. Lege die Datei zweimal direkt hintereinander. Prüfe den Übergang erst bei normaler Geschwindigkeit und dann Bild für Bild.

Für einen transparenten Export in [Kyron Studio auf itch.io](https://srdjankotarlic.itch.io/kyron-studio?utm_source=github&utm_medium=tutorial&utm_campaign=alpha_check_de) wählst du MOV mit PNG oder ProRes 4444 oder WebM mit VP9. MP4 mit H.264 hat einen festen Hintergrund.
