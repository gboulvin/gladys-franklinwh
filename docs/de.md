# FranklinWH

Gladys-Integration für FranklinWH-Heimspeicher (aGate): Ladestand, Solar-, Netz- und Hausleistung aus der FranklinWH-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **FranklinWH** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**, geben Sie E-Mail und Passwort Ihres Kontos der FranklinWH-App ein und speichern Sie. Mit **Verbindung testen** prüfen Sie die Angaben. Optional: eine Gateway-ID (leer = alle Gateways), die Schwelle für niedrigen Ladestand (Standard 20 %) und das Aktualisierungsintervall (Standard 300 s, mindestens 60 s). Der Zugriff erfolgt **nur über die Cloud**: das aGate hat keine lokale API.

## Nutzung

Öffnen Sie den Tab **Erkennung** und fügen Sie das Gateway hinzu. Jedes aGate liefert: Ladestand (%), Lade- und Entladeleistung, Solarerzeugung, Netzbezug und Einspeisung sowie Hausverbrauch (kW).

## Szenen und Dashboards

**Auslöser**: _Batterie niedrig_ (der Ladestand fällt einmalig auf die konfigurierte Schwelle) und _Betriebsmodus geändert_ (zeitvariabel, Eigenverbrauch, Notstrom). **Aktion**: _Batteriedaten aktualisieren_ liest die Cloud sofort und liefert Ladestand, Modus, Haus- und Solarleistung. **Widget**: _Batteriestatus_ zeigt Ladestand, Haus- und Solarleistung live, den Modus und einen Aktualisieren-Knopf.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-franklinwh/issues). Ihr Passwort wird nur an die FranklinWH-Cloud gesendet und nie in die Logs geschrieben.
