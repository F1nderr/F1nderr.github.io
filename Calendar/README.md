# JDM Christmas Calendar

Zimowy adwentowy kalendarz dla klasycznych japońskich samochodów: 24 drzwi, z których każde odsłania prawdziwą fotografię legendy JDM z lat 80., 90. i początku 2000.

Zbudowana w czystym HTML, CSS i vanilla JavaScript — bez frameworków, bez kroku budowania, bez backendu.

## Uruchomienie

Strona jest w pełni statyczna. Otwórz `index.html` bezpośrednio albo serwuj katalog:

```bash
python3 -m http.server 8000
```

następnie wejdź na <http://localhost:8000>.

## Struktura

```
index.html            szkielet strony (nagłówek, kontener siatki, modal, stopka)
css/style.css         całe stylowanie: paleta, drzwi, animacja 3D, modal, śnieg, reguły responsywności
js/data.js            24 samochody: nazwy, generacje, lata, silniki, ciekawostki, zdjęcie + kredyt
js/app.js             zachowanie: budowa kalendarza, animacja drzwi, modal, localStorage, śnieg
assets/images/        24 fotografie (zapisane lokalnie, na licencjach CC)
assets/images/CREDITS.md   autor + licencja + strona źródłowa każdego zdjęcia
tools/                skrypty pomocnicze użyte do wyszukania/pobrania zdjęć (do uruchomienia niewymagane)
```

## Uwagi

- Otwarte drzwi są zapamiętywane w `localStorage` (klucz `jdm-advent-opened-v1`); otwarte drzwi dostają złotą gwiazdkę i zostają otwarte.
- Wszystkie drzwi są dostępne od razu — nic nie jest zablokowane datą.
- Animacje respektują `prefers-reduced-motion`; śnieg pada na canvasie i pauzuje, gdy karta jest ukryta.
- Klawiatura: drzwi to przyciski (Enter/Spacja otwierają), modal przechwytuje fokus, zamyka się Escape lub kliknięciem poza nim i oddaje fokus do drzwi, z których przyszedł.
- Kliknięcie zdjęcia w modalu powiększa je / zmniejsza.

## Zdjęcia

Każdy obraz to prawdziwa fotografia z Wikimedia Commons na free license (CC BY / CC BY-SA / CC0 / public domain), zapisana w `assets/images/` z pełną atrybucją w `assets/images/CREDITS.md` oraz w stopce strony.
