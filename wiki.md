# 📈 Sparplanrechner - Wiki & Dokumentation

Willkommen in der Dokumentation des **Sparplanrechner Pro**. Diese Anwendung ist ein Werkzeug zur quantitativen Vermögensprojektion und Szenario-Planung.

## 🚀 Überblick
Der Sparplanrechner ermöglicht es dir, Zinseszins-Effekte, monatliche Sparraten und Inflation in einer interaktiven Web-Anwendung zu analysieren. Er wurde mit **React**, **Tailwind CSS** und **Recharts** entwickelt.

---

## 🛠 Features

### 1. Basis-Parameter
Hier legst du die Grundsteine deiner Berechnung:
*   **Startkapital:** Dein aktuelles Vermögen zu Beginn.
*   **Monatliche Rate:** Der Betrag, den du jeden Monat investierst.
*   **Rendite (p.a.):** Die erwartete jährliche Wertsteigerung in Prozent.
*   **Dauer (Jahre):** Der Zeitraum deines Investments.
*   **Inflationsrate:** Erwartete Geldentwertung, um den **Kaufkraft-Wert** (Realwert) zu berechnen.

### 2. Projektions-Grafik (Visualisierung)
Ein interaktiver Chart, der drei Kurven zeigt:
*   🟢 **Nominal:** Der reine Kontostand (Zahlenwert).
*   🟡 **Kaufkraft:** Der inflationsbereinigte Wert (was das Geld heute wert wäre).
*   🔵 **Investiert:** Die Summe deiner Einzahlungen ohne Zinsen.

### 3. Interaktive Zielplanung
Dieses Modul erlaubt eine Rückwärts-Kalkulation:
*   **Zielkapital fixieren:** Berechnet automatisch, nach wie vielen Monaten du dein Ziel bei aktuellen Parametern erreichst.
*   **Zeit fixieren:** Berechnet, wie hoch dein Endkapital nach einer bestimmten Zeit sein wird.

### 4. Datenblatt (Tabelle)
Eine detaillierte Auflistung aller Werte. Über den **Monatlich-Toggle** kannst du zwischen einer jährlichen Zusammenfassung und einer hochauflösenden monatlichen Ansicht wechseln.

---

## 🌐 Hosting & Deployment
Die App ist so vorkonfiguriert, dass sie auf jedem Standard-Hoster (wie Strato, Ionos, etc.) läuft, der statisches HTML/JS/CSS unterstützt.

### Schritt-für-Schritt Anleitung (Strato):
1.  Führe lokal im Projektordner den Befehl `npm run build` aus.
2.  Es entsteht ein Ordner namens `dist`.
3.  Lade den **Inhalt** des `dist`-Ordners per FTP in deinen Webspace-Ordner hoch.
4.  Fertig! Die Anwendung ist unter deiner Domain erreichbar.

---

## 👨‍💻 Technologie-Stack
*   **Vite:** Build-Tool für extrem schnelle Ladezeiten.
*   **React:** UI-Framework für die interaktive Logik.
*   **Recharts:** Für die performante Darstellung der Finanz-Graphen.
*   **Tailwind CSS:** Für das moderne, responsive Design mit Glassmorphism-Elementen.
*   **Lucide-React:** Für die hochwertigen Interface-Icons.

---

## ⚖️ Mathematische Grundlagen
*   **Zins-Kalkulation:** erfolgt auf monatlicher Basis (`r = (1 + Jahreszins)^(1/12) - 1`).
*   **Inflation:** Der Realwert wird durch Division des Nominalwerts durch den akkumulierten Inflationsfaktor berechnet.
