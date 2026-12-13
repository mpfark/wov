# Afgrænset rettelse til SQL-overgangen

Den første overgang stoppede ved Grand Finale. Kontrollen bagefter bekræftede, at ingen migration blev installeret, Familiarity fortsat er version 1, og karakterernes attributes, progression og inventory er uændrede.

Sammenligningen af alle 36 abilities og 28 fælles baser fandt forskelle mellem live-kataloget og de lokale før-billeder for Grand Finale, Consecration, Battle Cry og Rend. Det er beskrivelser/formelnoter og Battle Crys gamle `applies_crit_reduction`-flag. Tallene i de eksisterende magnitude-formler matcher.

En særskilt ny SQL-fil retter kun de ti berørte forventede felter og tilføjer den manglende afstemning af Battle Crys base med den allerede gennemgåede kanoniske 10-procentpoints crit-reduktion. Alle øvrige slutværdier, CP-regler, karakterbeskyttelser, adgangsregler og funktionsvagter er uændrede. Den oprindelige SQL-fil er bevaret.

Ny fil: `docs/operations/attribute-redesign-stage-3-cutover-hosted.sql`.
SHA-256: `c0e3fccc6be3b4cfb4c169757763d3b2d4d31eee89f20917062068321ae19717`.

Ni lokale PostgreSQL-tests består mod de nu observerede katalogværdier. De kontrollerer kanonisk katalogparitet, rollback ved ukendt formelnote, karakterbevarelse, CP/MP, Force Shield, WIS-læring, replay og privat adgang. De er ikke live-kampverifikation.

Godkendelse betyder installation af denne præcise nye fil efter en frisk kontrol af, at verden stadig sover og ingen kampe kører. Kampserver og respec følger kun efter verificeret SQL, under dine særskilte godkendelser. Frontend publicerer du manuelt.
