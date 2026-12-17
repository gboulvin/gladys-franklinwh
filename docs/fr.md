# FranklinWH

Intégration Gladys pour les batteries domestiques FranklinWH (aGate) : charge, solaire, réseau et consommation, lus depuis le cloud FranklinWH.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **FranklinWH** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre compte de l'application FranklinWH, puis enregistrez. **Tester la connexion** les vérifie. Facultatif : un identifiant de passerelle (vide = toutes), le seuil de batterie faible (20 % par défaut) et l'intervalle de rafraîchissement (300 s par défaut, 60 s minimum). L'accès se fait **uniquement par le cloud** : l'aGate n'a pas d'API locale.

## Utilisation

Ouvrez l'onglet **Découverte** et ajoutez la passerelle. Chaque aGate fournit : niveau de batterie (%), puissance de charge et de décharge, production solaire, import et export réseau, consommation de la maison (kW).

## Scènes et tableaux de bord

**Déclencheurs** : _Batterie faible_ (le niveau descend au seuil configuré, une seule fois) et _Mode de fonctionnement modifié_ (heures creuses/pleines, autoconsommation, secours). **Action** : _Rafraîchir les données de la batterie_ lit le cloud tout de suite et renvoie niveau, mode, puissances maison et solaire. **Widget** : _État de la batterie_ affiche en direct le niveau, la maison et le solaire, le mode et un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-franklinwh/issues). Votre mot de passe n'est envoyé qu'au cloud FranklinWH et n'est jamais écrit dans les logs.
