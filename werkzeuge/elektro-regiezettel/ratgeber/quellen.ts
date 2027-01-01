import type { Quelle } from '../../../baukasten/typen'

// Alle Quellen abgerufen am 01.01.2027.
export const Q = {
  vob15: { text: '§ 15 VOB/B, Stundenlohnarbeiten (dejure.org)', url: 'https://dejure.org/gesetze/VOB-B/15' },
  vob2: { text: '§ 2 VOB/B, Vergütung, Absatz 10 (dejure.org)', url: 'https://dejure.org/gesetze/VOB-B/2' },
  bgb632: { text: '§ 632 BGB, Vergütung (lexetius.com)', url: 'https://lexetius.com/BGB/632' },
  bgb649: { text: '§ 649 BGB, Kostenanschlag (gesetze-im-internet.de)', url: 'https://www.gesetze-im-internet.de/bgb/__649.html' },
  bgh2003: { text: 'BGH, Urteil vom 24.07.2003, VII ZR 79/02 (lexetius.com)', url: 'https://lexetius.com/2003,2317' },
  bgh2009: { text: 'BGH, Urteil vom 28.05.2009, VII ZR 74/06 (lexetius.com)', url: 'https://lexetius.com/2009,1336' },
  stuttgart: { text: 'OLG Stuttgart, 29.01.2026, 13 U 48/24 (Besprechung bei Rödl & Partner)', url: 'https://www.roedl.com/insights/oberlandesgericht-stuttgart-stundenlohnvereinbarung/' },
  hamm: { text: 'OLG Hamm, Urteil vom 08.02.2011, 21 U 88/10 (Besprechung bei bauprofessor.de)', url: 'https://www.bauprofessor.de/news/stundenzettel-nicht-unterzeichnet/' },
  handwerksblatt: { text: 'Handwerksblatt: Anforderungen an Stundenlohnzettel, mit OLG Köln, 24 U 167/07', url: 'https://www.handwerksblatt.de/themen-specials/handwerker-rechnung-was-sie-wissen-sollten-themen-special/stundenlohnzettel-anforderungen-an-die-stundenabrechnung-stundenzettel-urteil-werklohn-stundenverguetung-vob' },
  bauprofessor: { text: 'bauprofessor.de: Inhalt von Stundenlohnzetteln', url: 'https://www.bauprofessor.de/stundenlohnzettel/' },
  aufrunden: { text: 'Handwerksblatt: Aufrundung im Stundenlohn (HWK Köln)', url: 'https://www.handwerksblatt.de/betriebsfuehrung/aufrundung-im-stundenlohn-was-erlaubt-ist-und-was-nicht' },
  test: { text: 'Stiftung Warentest: Handwerkerrechnung prüfen', url: 'https://www.test.de/Handwerker-Strich-durch-die-Rechnung-1567370-2567370/' },
  widerruf: { text: 'ZDH Praxis Recht: Widerruf bei Verbraucherverträgen (PDF, November 2022)', url: 'https://www.hwk-do.de/wp-content/uploads/2023/03/ZDH-Praxis-Recht-Widerrufsrecht-November-2022.pdf' },
  kva: { text: 'HWK Frankfurt-Rhein-Main: Kostenvoranschlag (PDF, September 2025)', url: 'https://www.hwk-rhein-main.de/adbimage/16336/asset-original//kostenvoranschlag_092025.pdf' },
  steuerbonus: { text: 'ZDH: Steuerbonus für Handwerkerleistungen (PDF, Mai 2023)', url: 'https://zdh.de/fileadmin/noindex/ZDH_Flyer_Steuerbonus_MAI2023_WEB01.pdf' },
  rechnung: { text: 'IHK Hanau: Pflichtangaben für Rechnungen', url: 'https://www.ihk.de/hanau/recht/rechtsgebiete/steuern/neue-pflichtangaben-fuer-rechnungen-6991114' },
  erechnung: { text: 'DIHK: E-Rechnung, Übergangsfristen 2027', url: 'https://www.dihk.de/de/serviceportal/fuer-gewerbetreibende-unternehmer/recht-regeln-und-sicherheit/e-rechnung-2027-endet-fuer-groessere-betriebe-die-allgemeine-uebergangsfrist--194590' },
  aufbewahrung: { text: 'IHK Region Stuttgart: Aufbewahrungspflichten', url: 'https://www.ihk.de/stuttgart/fuer-unternehmen/recht-und-steuern/steuerrecht/verfahrensrecht/aufbewahrungspflichten-4849274' },
  mischkalkulation: { text: 'Deutsche Handwerks Zeitung: Mischkalkulation (Juni 2026)', url: 'https://www.deutsche-handwerks-zeitung.de/mischkalkulation-was-handwerker-dazu-wissen-muessen-317758/' },
  anfahrt: { text: 'STREIT Software: Anfahrtskosten als Handwerker berechnen', url: 'https://www.streit-software.de/wissen/anfahrtskosten-handwerker' },
  svs: { text: 'STREIT Software: Stundenverrechnungssatz eines Elektrikers', url: 'https://www.streit-software.de/wissen/stundenverrechnungssatz-elektriker' },
} satisfies Record<string, Quelle>
