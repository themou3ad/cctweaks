# Installer ccTweaks

ccTweaks remplace la barre d'état de Claude Code par une ligne de statistiques
de la session : modèle, dossier et branche git, contexte utilisé, coût estimé, durée, tokens, nombre de
tours. Il ajoute aussi des thèmes, des sons de notification et des
statistiques sur toutes tes sessions. Aucune dépendance : seulement Node.js.

## Prérequis

- Claude Code installé (en ligne de commande ou dans un IDE).
- Node.js 18 ou plus récent : `node --version`.
- Un accès à ce dépôt GitHub (il est privé : demande à être ajouté comme
  collaborateur).
- Facultatif : une Nerd Font dans ton terminal pour le thème `powerline` ;
  macOS (`afplay`) ou Linux (`paplay`/`aplay`) pour les sons.

## 1. Récupérer et installer

```bash
git clone git@github.com:themou3ad/cctweaks.git
cd cctweaks
npm install -g .
```

`npm install -g .` copie le dossier dans les paquets globaux de npm et met la
commande `ccTweaks` dans le PATH. Vérifie : `ccTweaks --help`.

Variante pour modifier le code : `npm link` au lieu de `npm install -g .`. La
commande globale pointe alors sur ton clone, et chaque modification est prise
en compte tout de suite.

> Si `npm install -g` demande des droits administrateur, ne lance pas `sudo` :
> règle plutôt le préfixe de npm (`npm config set prefix ~/.npm-global`, puis
> ajoute `~/.npm-global/bin` à ton PATH) ou utilise un gestionnaire de versions
> de Node (nvm, fnm, mise).

## 2. Brancher la barre d'état

```bash
ccTweaks setup              # pour toutes tes sessions (~/.claude/settings.json)
ccTweaks setup --project    # seulement pour le projet courant (.claude/settings.json)
```

Ce que fait `setup` :

- il écrit `"statusLine": {"type": "command", "command": "ccTweaks"}` dans les
  réglages de Claude Code ;
- si tu avais déjà une barre d'état, il ne l'écrase pas : il garde sa commande
  dans l'option `chain`, et les deux s'affichent, l'ancienne au-dessus.
  `ccTweaks setup --force` la remplace sans la garder.

Relance Claude Code : la barre apparaît sous la zone de saisie, par exemple :

```
Opus 5.5 │ 📁 mon-projet │ ⎇ main │ ████░░░░░░ 42% (96K/200K) │ $0.34 │ 12m 30s │ 84Kin/12Kout │ 8 turns
```

## 3. Personnaliser (facultatif)

```bash
ccTweaks skin list                  # thèmes disponibles
ccTweaks skin apply neon            # en choisir un
ccTweaks sound on                   # sons à la fin d'une tâche, à une question
ccTweaks config set stats '["model","context","cost","duration"]'   # statistiques affichées
ccTweaks analytics                  # historique de tes sessions (en tokens : le coût n'est pas dans les transcripts)
ccTweaks config path                # où est la config (~/.config/ccTweaks/config.json)
```

## Bon à savoir sur les chiffres

- **Coût** : estimation de Claude Code au tarif de l'API. Sur un abonnement
  Pro ou Max, ce n'est pas ce que tu paies.
- **Contexte** : le pourcentage compte comme déjà utilisée la marge que Claude
  Code garde pour l'auto-compaction (16,5 %, option `autoCompactBufferPct`).
  À 100 %, la compaction automatique est imminente.
- **Tours** : les messages envoyés dans la session ; les résultats d'outils et
  les notifications que Claude Code ajoute lui-même ne comptent pas.

## Mettre à jour

```bash
cd cctweaks
git pull
npm install -g .     # inutile si tu as utilisé npm link
```

## Désinstaller

D'abord retirer les hooks que ccTweaks a ajoutés, sinon Claude Code continuera
d'appeler une commande qui n'existe plus :

```bash
ccTweaks sound off     # si tu avais activé les sons
ccTweaks motd clear    # si tu avais mis un message d'accueil
npm uninstall -g cctweaks
```

Puis retire le bloc `statusLine` de `~/.claude/settings.json` (ou remets ton
ancienne commande, gardée dans `chain` de `~/.config/ccTweaks/config.json`), et
supprime `~/.config/ccTweaks` si tu ne veux pas garder la config.

## Ce que ccTweaks modifie

- `~/.claude/settings.json` (ou `.claude/settings.json` du projet), seulement
  avec `setup`, `sound on|off` et `motd set|clear`. Le reste du fichier est
  gardé, l'ancienne version est copiée dans `settings.json.cctweaks-backup`, et
  un fichier illisible ou au JSON invalide n'est jamais réécrit : la commande
  s'arrête et dit pourquoi.
- Sa propre config, `~/.config/ccTweaks/`.
- Rien d'autre, et aucun accès réseau.

## En cas de problème

- **Pas de barre** : `ccTweaks --help` marche-t-il dans un terminal ? Sinon le
  dossier `bin` de npm n'est pas dans le PATH (`npm prefix -g`). Claude Code
  lance la commande sans ton profil de shell : si `ccTweaks` n'est trouvé
  qu'après un `source`, mets le chemin complet dans `settings.json`
  (`which ccTweaks`).
- **Barre vide ou figée** : ccTweaks n'affiche rien plutôt que de casser la
  barre ; teste à la main avec
  `echo '{"model":{"display_name":"test"}}' | ccTweaks`.
