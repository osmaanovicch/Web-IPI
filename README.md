# Web-IPI
## Pokretanje

Otvorite `index.html` u pregledniku. Kroz meni **Student Fun Zone** otvorite Bingo, Kviz, Whiteboard, Vision Board, Kanban ili Akvarijum. PDF izvoz i Kanban PNG izvoz koriste biblioteku koja se učitava preko interneta.

## Whiteboard

Odaberite boju i debljinu pa crtajte mišem ili dodirom. Crtež možete snimiti kao PNG ili PDF. Dugme **Pošalji mailom** otvara polje za adresu, a zatim pokreće zadani program za mail. Snimljeni crtež dodajte ručno kao prilog.

## Vision Board

Dodajte bilješku, sliku ili citat. Kliknite tekst da ga izmijenite, povucite stavku držeći dugme **Pomjeri** ili je obrišite klikom na **×**. **Sačuvaj ploču** sprema raspored u pregledniku. Ploču možete snimiti kao PDF pa je ručno priložiti u poruci otvorenoj preko dugmeta **Pošalji mailom**.

## Kanban

Kliknite **Dodaj zadatak** i unesite opis. Zadaci se prvo pojavljuju u koloni **Za uraditi**, a zatim ih možete povući u **U toku** ili **Gotovo**. **Očisti ploču** briše sve zadatke nakon potvrde. Ploču možete snimiti kao PNG ili PDF i ručno je priložiti u poruci otvorenoj preko dugmeta **Pošalji mailom**.

## Akvarijum

Izaberite ribu ili dekoraciju iz popisa **Element** pa kliknite **Dodaj**. Elemente možete povlačiti mišem ili dodirom. Za brisanje kliknite na element pa na **Obriši odabrano**. Pomoću birača **Boja vode** promijenite izgled vode. Akvarijum možete preuzeti kao PNG ili PDF i ručno dodati kao prilog u mailu.

Ribe plivaju u zonama označenim u popisu. Pri povlačenju ribe ostaju unutar svoje zone. Svaki klik na **Nahrani ribe** ubacuje novu porciju na nasumična mjesta, čak i dok prethodna još tone. Ribe u blizini doplivaju do hrane. Ribe, dekoracije, raspored nakon izmjene i boja vode automatski se čuvaju u pregledniku.

Kliknite na ribu, upišite ime i izaberite **Sačuvaj ime**. Ime se prikazuje iznad ribe kad preko nje pređete mišem. Prazno polje uklanja ranije sačuvano ime.

## Izvori

- [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) za izvoz Bingo lista, Whiteboarda, Vision Boarda, Kanbana i Akvarijuma.
- Logo, fotografije, kursor za Whiteboard i slike Vision Boarda preuzeti su iz dostavljenih materijala vježbi.
- Ribe, dekoracije i pijesak nacrtani su u JavaScriptu pomoću HTML Canvas API-ja.
