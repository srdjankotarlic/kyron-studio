# Kyron Studio

![Kyron Studio sa podešavanjima teksta i LIVE kajronom preko slike trajekta u pregledu uživo](../assets/demo/kyron-studio-interface-3200.webp)

**Napravi pokretni video-kajron ili natpis sa prozirnom pozadinom na Windows i Mac računaru.**

1. **[GitHub Sponsors · 4 USD jednokratno](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=702905)** — koristi lični GitHub nalog. Pozivnica za preuzimanje može da kasni.
2. **[itch.io · Preuzmi odmah](https://srdjankotarlic.itch.io/kyron-studio?utm_source=github&utm_medium=referral&utm_campaign=kyron_studio&utm_content=readme_sr)** — preuzimanje je dostupno čim uplata bude potvrđena, bez čekanja pozivnice.
3. [Gumroad](https://kotagimna.gumroad.com/l/kyron-studio) — ako ti prve dve opcije ne odgovaraju.

[English](../README.md)

![LIVE i sportski kajron napravljeni u Kyron Studiju, preko snimka trajekta i regate](../assets/demo/kyron-live-and-sports-tickers.gif)

[Pogledaj tutorijal na YouTubeu, 2:10 (na engleskom)](https://www.youtube.com/watch?v=TaFahe1bwA0) · [Pogledaj demo od 30 sekundi (MP4)](../assets/demo/kyron-studio-demo-1080p.mp4)

Unesi tekst, dodaj logotip ili grafiku klijenta i izvezi video za prenos, ekran ili montažu. Za prozirnost izaberi WebM ili MOV, a za punu pozadinu MP4. Posle instalacije aplikacija radi lokalno.

## Kupovina i instalacija

Izaberi samo jednu opciju. Ako si već platio, nema potrebe za novom kupovinom.

1. **[GitHub Sponsors](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=702905)** — sačekaj pozivnicu i prihvati je sa naloga kojim si platio. Zatim [otvori preuzimanja](https://github.com/protimer-downloads/kyron-installers/releases/latest).
2. **[itch.io · Preuzmi odmah](https://srdjankotarlic.itch.io/kyron-studio?utm_source=github&utm_medium=referral&utm_campaign=kyron_studio&utm_content=install_sr)** — otvori stranicu za preuzimanje posle potvrde uplate ili koristi link iz potvrde o kupovini.
3. [Gumroad](https://kotagimna.gumroad.com/l/kyron-studio) — ako ti prve dve opcije ne odgovaraju, link za preuzimanje dobićeš u potvrdi o kupovini.

| Računar | Instalater |
| --- | --- |
| Windows 10/11 x64 | Pokreni `Kyron-Studio-Windows-Setup.exe`. |
| Mac sa Apple Silicon procesorom, macOS 13+ | Raspakuj `Kyron-Studio-macOS.zip` i premesti aplikaciju u Applications. |

Podrazumevani jezik je engleski. Izaberi **Srpski** u meniju za jezik. Izbor ostaje sačuvan, a tekst kajrona ostaje onakav kakav si uneo.

Video-pogon je uključen. Proveri preuzete fajlove preko `SHA256SUMS.txt`. Windows instalater nema izdavački digitalni potpis, a Mac aplikacija nije notarizovana.

## Napravi kajron

1. U panelu **Tekst** unesi sadržaj. Novi redovi se spajaju znakom **•**.
2. Podesi **Izgled** i **Kretanje**, ili izaberi gotov stil.
3. Za potpuno prozirnu pozadinu uključi **Samo slova — potpuno prozirna pozadina**.
4. Za manje fajlove izaberi **Manji fajl** i **Samo traka kajrona**.
5. Klikni **Podesi render**, izaberi jedan ili više formata, unesi ime i izaberi folder. Klikni **Renderuj**. Svi izabrani fajlovi nastaju istovremeno, bez audio zapisa, sa istim imenom i različitim nastavcima. Redni broj se povećava jednom po uspešnom renderu.

**Tekst** — Dugme **Kopiraj** kopira označeni deo ili ceo tekst. **Nalepi** ubacuje tekst na mesto kursora ili menja označeni deo. **Obriši** prazni polje i zadržava izgled. Dostupan je i meni na desni klik.

**Kretanje** — Novi projekti počinju na 60 FPS. Uskladi FPS sa prenosom. Za pomak od jednog piksela po kadru probaj 100 px/s na 100 FPS ili 120 px/s na 120 FPS. Prikaz zavisi od osvežavanja ekrana i brzine dekodiranja. Probaj 120 px/s za 60 FPS ili 100 px/s za 50 FPS. U oba slučaja pomeranje je dva piksela po kadru. Prevuci mišem po vremenskoj liniji ili klikni na nju i koristi strelice za pregled po kadrovima. Za lakšu reprodukciju izvezi samo traku.

**WebM VP9** je preporučen za male prozirne fajlove. **MOV PNG** čuva alpha kanal
bez gubitka kvaliteta. **MOV / Najviši kvalitet** koristi ProRes 4444 i pravi velike
fajlove. **MP4 H.264** ima punu pozadinu i nije dostupan u režimu „Samo slova”.

Možeš da menjaš veličinu i boju slova, podebljanje, velika slova, boju i neprozirnost
trake, oznaku na početku, visinu kajrona, zaobljenje uglova, položaj, odmak, smer i
brzinu kretanja. Izvoz podržava 25/30/50/60/100/120 FPS, standardne rezolucije do 4K i
prilagođene dimenzije, kao traku ili ceo kadar.

Veličina fajla zavisi od trajanja, rezolucije i broja frejmova. Kompresija ne seče
tekst. Ako veoma dugačak tekst sa velikim slovima pređe širinu slike od 32760 px,
smanji slova ili skrati tekst prema obaveštenju u aplikaciji.

## Klijentove grafike, slike i gotovi izgledi

U delu **Tvoje grafike i slike** klikni **Uvezi grafiku trake** za pozadinu ili
**Dodaj logo ili sliku** za poseban element. Podržani su statični **PNG, JPG/JPEG,
WebP i SVG** fajlovi, uključujući providne slike. Široka grafika prilagodi visinu
trake; viša grafika počinje preko celog kadra.

Izaberi sloj i prevuci ga u pregledu ili unesi položaj, širinu, visinu i
neprozirnost. Sloj može biti ispod ili preko teksta, sa koordinatama unutar trake
ili celog kadra. Za grafike izvan trake izaberi izvoz **Ceo kadar**. Kroz
**Položaj teksta na grafici** odredi gde tekst prolazi, nezavisno od slike.

Dostupno je **15 izgleda**: Samo tekst, Studio, Uživo, Vesti, Najnovije, Sport,
Biznis, Zaobljeni, Staklo, Okvir, Preliv, Dijagonala, Dvostruka linija, Neon i
Minimal. Boje, oblik trake i oblik oznake menjaš u panelu **Izgled**. Tekst oznake
(„Uživo”, „LIVE” ili bilo koji drugi) i velika/mala slova možeš sam da odrediš.
**Sačuvaj moj izgled** čuva do 12 ličnih izgleda, uključujući izabrani font, bez
promene sadržaja kajrona. Lične izglede napravljene pre verzije 2.0.1 jednom
ponovo sačuvaj da zabeleže i font.

Istaknuto dugme **Samo tekst · bez grafike** sakriva sve slike i pozadine, uz
potpunu providnost. Postavke slika ostaju sačuvane za povratak u grafički režim.

Ulazni fajl može imati do 20 MB. SVG mora biti samostalan; uvozi se kao lokalni
PNG i ne učitava spoljne fajlove. Slike se prilagođavaju na najviše 4096 px po
strani i 8 MB. Biblioteka podržava 64 slike / 64 MB, a projekat do 12 slojeva.
Sačuvan JSON projekat **sadrži korišćene slike**, pa ga prenosiš na drugi računar
sa verzijom 2.0 ili novijom. Ograničenje projekta je 64 MB. Originalne klijentove
fajlove aplikacija ne menja. Stariji projekti ostaju podržani.

## Dodavanje fontova

Klikni **Tekst → Dodaj fontove…** i izaberi TTF, OTF, WOFF ili WOFF2. Font se
pojavi u listi kao **Tvoj font** i ostaje dostupan posle zatvaranja programa.
Čuva se u biblioteci aplikacije; nije potrebna instalacija u operativni sistem.

Podržano je 32 fonta, do 10 MB po fontu i 40 MB ukupno. Na drugom računaru dodaj
isti originalni font pre otvaranja projekta. Ako nedostaje, aplikacija privremeno
bira Arial i prikaže obaveštenje. Gotovom videu font nije potreban na OBS računaru.

Sačuvaj/učitaj projekat preko **Ctrl+S / Ctrl+O** na Windowsu ili **⌘S / ⌘O** na
Mac-u. JSON projekti rade na oba sistema i podržani su stariji Kajron Studio
projekti. Projektni fajl ne sadrži sam font.

## Ubacivanje u OBS

1. **Sources → + → Media Source**.
2. Uključi **Local File** i izaberi video.
3. Uključi **Loop**, a po želji i **Restart playback when source becomes active**.
4. Postavi izvor iznad kamera i ostalih izvora. Pomeri kajron na dno scene.
5. Za isti kajron u više scena koristi **Add Existing**.

Dobijaš video-fajl; za prikaz u OBS-u nisu potrebni Browser Source ni web stranica.

## Izvorni kod i podrška

Kod aplikacije je pod **MIT licencom**. Video-pogon i runtime imaju svoje licence.
[Licence biblioteka](../THIRD_PARTY_NOTICES.md) · [Izgradnja](BUILD.md) ·
[Provere i ograničenja](VALIDATION.md).

Za problem otvori [GitHub issue](https://github.com/srdjankotarlic/kajron-atomic-studio/issues)
i navedi sistem, verziju programa, format i postupak kojim se problem ponavlja.
Koristi probni tekst umesto privatnih projekata.
