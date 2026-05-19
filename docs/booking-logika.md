# Booking logika

## Zdroj dat

### Program
Obsazené / existující termíny.

### Kdy to nejde
Restrikce.

### Číselník
Repertoár představení.

---

# Typy restrikcí

## obsazeno
Den nelze objednat.

## omezeně
Den lze objednat pouze:
- do max km

---

# Výpočet km

Vzorec:
- vzdušná vzdálenost
- × 1.44

---

# PSČ

Požadavky:
- přesně 5 číslic

Dokud není validní:
- kalendář je neaktivní

---

# Dny v týdnu

JavaScript:

0 = neděle
1 = pondělí
2 = úterý
3 = středa
4 = čtvrtek
5 = pátek
6 = sobota

---

# Datumy

Nepoužívat:
- toISOString()
- new Date("YYYY-MM-DD")

Používat:
- parseLocalDate()
- toLocalDateKey()

Kvůli timezone bugům.

---

# Jakékoli

Pokud je vybráno:
„jakékoli“

pak:
- den je dostupný,
pokud:
- alespoň jedno představení lze odehrát.