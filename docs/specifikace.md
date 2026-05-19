# Divadlo PUK — Technická specifikace

## Cíl projektu

Vytvořit frontendový prototyp rezervačního systému Divadla PUK pomocí:

- Next.js
- TypeScript
- App Router
- Tailwind CSS

Aktuální stav:
- localhost prototyp
- zatím NE WordPress plugin

Systém bude později exportován jako WordPress plugin kompatibilní s Divi.

---

# Datové zdroje

Používat veřejné Google Sheets CSV exporty.

## Program představení

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=386544968#gid=386544968

Použití:
- veřejný program
- obsazené termíny v kalendáři

---

## Kdy to nejde

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=1997510678#gid=1997510678

Použití:
- restrikce dostupnosti
- omezení podle dnů
- omezení podle vzdálenosti

---

## Nastavení pluginu

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=151718304#gid=151718304

Použití:
- výchozí PSČ
- budoucí konfigurace systému

---

## Číselník představení

https://docs.google.com/spreadsheets/d/1E2Yc26eDoTc3Tr_se98vlYkrXkb0LnwC/edit?gid=1777851307#gid=1777851307

Použití:
- seznam repertoáru
- interní show codes
- booking selector

---

# Mockupy

Používat:

- /mockups/program.jpg
- /mockups/objednavka.jpg

Mockupy jsou hlavní vizuální reference.

Ne:
- redesign UI
- SaaS estetika
- startup styl

Ano:
- editorial layout
- divadelní tiskovina
- kompaktní rytmus
- vintage proporce

---

# Program

## Veřejné akce

Zobrazit:
- datum
- čas
- název
- místo
- odkaz „stránky pořadatele“
- tlačítko vstupenek (jen pokud existuje URL)

---

## Neveřejné akce

Zobrazit:
- datum
- název
- text „neveřejné“

Nezobrazovat:
- místo
- URL pořadatele
- vstupenky

---

# Minulé akce

Minulé akce:
- zůstávají viditelné
- opacity cca 0.5

---

# Objednávkový systém

Route:
`/orders`

Obsah:
- selector představení
- PSČ
- tlačítko „Zobrazit“
- legenda
- kalendář dostupnosti

---

# Chování kalendáře

Desktop:
- 3 měsíce vedle sebe

Mobil:
- 1 měsíc
- navigace pod kalendářem

---

# Aktivace kalendáře

Kalendář zůstává neaktivní dokud:
- není zadáno validní PSČ
- a není kliknuto na „Zobrazit“

Validní PSČ:
- přesně 5 číslic

---

# Typy dnů

## Hrajeme
Tmavě hnědá:
#583726

---

## Volný termín
Béžová:
#ffe19d

---

## Prázdné buňky
Pouze jemný béžový outline.

---

# Restrikce

Zdroj:
Google Sheets „Kdy to nejde“

Typy:
- obsazeno
- omezeně

---

## obsazeno
Den nelze objednat.

---

## omezeně
Den lze objednat pouze:
- do max km

---

# Výpočet vzdálenosti

Zdroj:
`/data/puk_psc_souradnice.json`

Soubor:
- backend-only
- nikdy neposílat do browseru

Výpočet:
- Haversine distance
- vzdušná vzdálenost × 1.44

---

# Datumová logika

Nepoužívat:
- toISOString()
- new Date("YYYY-MM-DD")

Používat:
- parseLocalDate()
- toLocalDateKey()

Kvůli timezone problémům.

---

# Dny v týdnu

JavaScript:

- 0 = neděle
- 1 = pondělí
- 2 = úterý
- 3 = středa
- 4 = čtvrtek
- 5 = pátek
- 6 = sobota

---

# Show codes

Používat interní kódy:

- pejsek_kocicka
- halo_jacicku
- pohadka_ptaci
- muslenka

Speciální hodnota:
- vsechny

Neporovnávat display názvy.

---

# Typografie

## Enriqueta
Používat:
- titulky
- názvy představení
- datumové boxy
- buttony

---

## Roboto Slab
Používat:
- kalendář
- měsíce
- čísla dnů

---

# Architektura

Používat:
- reusable React components
- TypeScript types
- utility functions
- čistou modulární strukturu

Připravit architekturu pro:
- formuláře
- emaily
- WordPress export
- Divi integraci

---

# Budoucí formulář

Bude obsahovat:
- datum
- představení
- jméno
- email
- telefon
- poznámka

---

# Budoucí emaily

Po odeslání:
- email divadlu
- potvrzení návštěvníkovi

---

# Důležité

Neimplementovat funkce mimo specifikaci.

Zachovat:
- produkční architekturu
- modularitu
- čistý frontend
- neutrální background kompatibilní s Divi