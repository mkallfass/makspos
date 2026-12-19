# Icons

Vier handgezeichnete SVGs als Ersatz für die vier `primeicons`-Glyphen, die das Projekt
tatsächlich genutzt hat. Die Schriftdateien von `primeicons` wogen 633 kB für diese vier
Zeichen; als Inline-SVG kostet jedes ein paar hundert Bytes im JS-Bundle, und nicht
benutzte Icons landen gar nicht erst darin.

Gemeinsame Konventionen, damit sie untereinander passen:

- `viewBox="0 0 24 24"`, keine Füllung, Strich in `currentColor` mit Breite 2 —
  die Farbe kommt also von der Schaltfläche, in der das Icon sitzt.
- Standardgröße `size-5` über `class`; Aufrufer können sie überschreiben.
- `aria-hidden="true"`: die Icons stehen überall neben einer Beschriftung und
  hätten für Screenreader nichts zu sagen.
