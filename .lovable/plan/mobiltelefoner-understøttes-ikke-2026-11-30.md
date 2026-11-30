# Mobiltelefoner understøttes ikke

## Mål
Spillet understøttes kun på store tablets og pc-skærme. Åbnes det på en mobiltelefon, vises én besked om at enheden ikke understøttes, før login-skærmen og før resten af spillet indlæses. Telefon-specifik visning fjernes, så den ikke skal vedligeholdes.

## Hvad spilleren ser
- På en telefon: en mørk pergament-side med spillets navn og teksten "Wayfarers of Varneth understøtter ikke mobiltelefoner. Brug en stor tablet eller en computer." Ingen login, ingen knapper.
- På tablet og pc: præcis som i dag.
- Gælder alle sider (forside/login, spil, admin, galleri, nulstil adgangskode).

## Hvornår regnes en enhed som telefon
Enhedens korteste skærmside er under 768 punkter (fx iPhone, Android-telefoner). iPad mini (768) og større tablets er tilladt. Vi ser på selve skærmen, ikke vinduet, så et smalt browservindue på en pc ikke spærres ude; vender man en telefon på tværs, er den stadig spærret.

## Oprydning
- Spilskærmens telefon-tilstand (kortet som udskydeligt panel, telefon-justeringer i chatlinjen og guiden) fjernes. Tablet-tilstanden (karakterpanel som udskydeligt panel på skærme op til 1024) bevares.
- Mindste understøttede bredde dokumenteres som 1024 (tablet på langs) i layout-reglerne.

## Teknisk
- Ny `src/shared/device/support.ts`: ren funktion `isUnsupportedDevice({ screenWidth, screenHeight })` → `min < 768`.
- Ny `UnsupportedDeviceScreen` komponent med semantiske farver (ingen emoji).
- `src/App.tsx`: tjek før `QueryClientProvider`/router; returner skærmen tidligt, så login og registre ikke indlæses. Registry-hooks flyttes ind i en indre komponent så de ikke kører på telefoner.
- `src/pages/GamePage.tsx`: fjern `isMobile`-tilstand og telefon-gren for kortpanelet; fjern `isMobile`-prop fra `CommandInputBar` og telefon-gren i `GuideReader`. `use-mobile.tsx` bevares kun hvis shadcn-`sidebar` stadig bruger den.
- Test `src/shared/device/__tests__/support.test.ts`: 390x844 spærret, 844x390 spærret, 768x1024 tilladt, 1024x768 tilladt, 1920x1080 tilladt.
- Opdater `AGENTS.md` (én regel: telefoner afvises før app'en indlæses; ingen telefon-layouts) og hukommelse (mindste enhed = stor tablet). Opdater project-state og kør `project-state:check`.
- Verifikation med Playwright: telefon-viewport/skærm viser beskeden, 1280x800 viser login.
- Ingen database-, server- eller spilregelændringer. Ingen publicering; det gør Mik manuelt.
