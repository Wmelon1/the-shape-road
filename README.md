# The Shape Road

**A cel-shaded 3D tower defense built entirely from geometric shapes.** Hold the road against four
families of living geometry with 39 towers, from glossy orb-folk heroes to clockwork turrets and
crystal spirits. Play alone or with up to four friends over LAN.

![Gameplay](docs/screenshots/gameplay.jpg)

> Current version: **1.5.7 alpha**. Windows 10/11, 64-bit. Rendered on the GPU with three.js inside Electron.

## Download

1. Open the [latest release](https://github.com/Wmelon1/the-shape-road/releases/latest).
2. Download **The-Shape-Road-…-win64.zip**, unzip it anywhere, and run **The Shape Road.exe**.
3. That's it. The game checks for new releases when it starts and offers to update itself. Your profile is kept.

## Features

- **39 unique towers** in three roles: Offense, Defense and Support (plus 2 archived supports). Version 1.3 added 16 more, including a Gatling Hive, a Nova Cannon, a Storm Caller and a Chainbinder. Bring up to six per match. Towers have 3 to 7 upgrade levels: early upgrades are cheap, later ones steep, and every level visibly changes the model. The Shop and Loadout show each tower's DPS (damage per second to one enemy) and detection, and warn when a loadout can't handle flying or hidden enemies.
- **Orb Folk, turrets and entities**: humanoid towers are floating, disconnected glossy orbs with big expressive eyes. The rest are machines or living creatures such as a storm jellyfish, a frost wisp and a bramble beast. Bosses and minibosses can't be stunned, so plan for them.
- **62 enemies across four themed families**:
  - Meadow Sprites (Easy)
  - Clockwork Brigade (Normal)
  - Obsidian Legion (Hard)
  - Ancient Ruins (Catastrophic, where every enemy is unique)
- **Minibosses and final bosses with real attacks**: ground slams, hurled projectiles, summons (only while you are hitting them), curses, shields and meteor rain. Each final boss transforms in phase 2.
- **5 modes**: Easy (20 waves), Normal (30), Hard (35, with escalating curses), Catastrophic (45) and Endless.
- **30 maps in three themes**: Grasslands, the lava-soaked Magma Wastes and the Clockwork Works, each theme with its own look and music. Maps have up to 3 roads and up to 3 exits (a Shape Core at each), rated 1 to 5 stars by how hard they measured in bot testing.
- **Tower skins**: Common, Rare, Ultimate and Catastrophic skins from Skin Capsules bought with Shards. Catastrophic skins turn a tower into something completely different, like The Solar Eye or the Galleon Deck.
- **Hover anything** to highlight it and get a live info card. Tower cards show DPS, range, detection (Ground / Flying / Hidden) and the next upgrade. Enemy cards show HP, armor, traits and status.
- **LAN co-op for up to 4 players**, with live cursors, placement ghosts, pings, chat and quick-chat.
- **Progression**: start with six towers, earn Shards and unlock the rest in the Shop. Daily quests, challenge modifiers and records add replay value.
- **A stylised renderer**: toon shading, ink outlines, bloom, a soft pixel filter, and switchable colour and pixelation styles.

| | |
|---|---|
| ![Main menu](docs/screenshots/menu.jpg) | ![Boss fight](docs/screenshots/boss.jpg) |
| ![Hovering a tower](docs/screenshots/hover-tower.jpg) | ![Hovering an enemy](docs/screenshots/hover-enemy.jpg) |
| ![Upgrade menu](docs/screenshots/upgrade-menu.jpg) | ![Final bosses](docs/screenshots/bosses.jpg) |

### The Orb Folk

![Humanoid towers](docs/screenshots/towers-humanoids.jpg)

### Turrets and entities

![Turrets and entities](docs/screenshots/towers-entities.jpg)

### A few of the enemies

![Enemies](docs/screenshots/enemies.jpg)

## Controls

| Key | Action |
|---|---|
| 1-6 | Pick a tower from your hotbar |
| Left click | Place / select a tower (Shift+click keeps placing) |
| Hover | Highlight a tower or enemy and show its info card |
| Right click / Esc | Cancel placement / deselect |
| Right drag, WASD, wheel | Pan, move and zoom the camera |
| Q / E | Rotate the top camera |
| C | Toggle top view / free camera |
| U / X / T / F | Upgrade / sell / cycle targeting / use ability |
| Space | Start or skip a wave |
| Enter / V / G | Chat / quick-chat wheel / ping |
| F11 | Fullscreen |

## LAN co-op

Everyone must be on the same network. One player hosts with **Multiplayer > Host Game**; the others
see the game listed automatically, or can type the host's IP. The first time you host, allow the game
through the Windows firewall on **private** networks. It uses TCP 47821 (game) and UDP 47820 (discovery).

## Building from source

Requires Node.js 20+ on Windows.

```bash
cd source
npm install
npm run dev        # browser dev build at http://localhost:5173 (two tabs = LAN test)
npm start          # run the Electron app from source
npm run package    # build "The Shape Road.exe" into ../Game
npm run release    # zip ../Game and publish it as a GitHub release (uses the gh CLI)
npm run simtest -- normal meadow pellet,cannon,frost,golem,mill,drum   # headless balance bot
node scripts/maxbench.mjs 25          # one maxed copy of every tower, damage over 25 Hard waves
node scripts/pricecheck.mjs           # effective DPS per dollar invested at base, mid and max level
```

The in-game auto-updater reads the latest release of this repository and downloads the asset whose
name ends in `win64.zip`. To ship an update: bump `version` in `source/package.json`, add a changelog
entry in `source/src/data/changelog.js`, then run `npm run package` and `npm run release`.

## Project layout

```
source/
  app/            Electron main process, preload bridge, LAN networking, auto-updater
  src/engine/     renderer (post-processing), toon materials, model builder + animation system
  src/models/     tower models (kit + offense/defense/support) and enemy models (kit + 4 families)
  src/game/       match simulation (host-authoritative), towers, enemies, projectiles, effects
  src/data/       towers, enemies, modes, maps, save/progression, changelog
  src/ui/         menus, HUD, hover cards, chat, icons
  scripts/        build, package, release, icon generator, balance tools (simtest bot, maxbench, pricecheck)
docs/screenshots/ images used in this README
prompts/          every design prompt behind each version, kept for review
```

## Credits

Designed by Wmelon1 and built with [three.js](https://threejs.org) and [Electron](https://www.electronjs.org).
Every model, effect, sound and piece of music is generated procedurally in code. The game has no image or audio files.
