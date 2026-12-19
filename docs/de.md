# Pocket Casts

Pocket-Casts-Konto: Anzahl ungehörter Podcast-Folgen.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche nach **Pocket Casts** und klicke auf **Installieren**.
3. Warte, bis der Container startet: die Integration erscheint in der Liste.

## Konfiguration

Öffne den Tab **Konfiguration** und gib **E-Mail** und **Passwort** deines Pocket-Casts-Kontos ein (das Passwort wird als Geheimnis gespeichert und nie protokolliert), optional auch das Aktualisierungsintervall (standardmäßig 10 Minuten). Mit **Konto testen** prüfst du die Angaben. Die Integration braucht nur Internet (Cloud): sie fragt die Pocket-Casts-Server ab.

## Verwendung

Finde das Gerät **Pocket Casts**: es liefert die Anzahl **ungehörter Folgen** (neue, noch nicht gespielte Veröffentlichungen) und **begonnener Folgen**.

## Szenen und Dashboards

- **Auslöser** _Neue Folgen_: wird ausgelöst, wenn die Zahl ungehörter Folgen steigt. Variablen: `unplayed`, `new_count`, `latest_title`, `latest_podcast`.
- **Aktion** _Pocket Casts aktualisieren_: liest das Konto sofort, liefert `unplayed` und `in_progress`.
- **Widget** _Podcasts_: beide Zähler und eine Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-pocket-casts/issues). Pocket Casts hat keine offizielle öffentliche API: die Integration nutzt wie Home Assistant die API des Web-Players.
