THE SHAPE ROAD  -  v1.5.7 alpha
================================

HOW TO PLAY
-----------
Double-click "The Shape Road" shortcut in this folder
(or Game\The Shape Road.exe). It runs fullscreen-windowed; F11 toggles true fullscreen.

On first launch you'll pick a username. You start with 6 towers:
Pellet Trooper, Boomstack Cannon, Frost Wisp, Bulwark Golem, Harvester Mill, War Drummer.
Earn Shards by playing, then unlock the other 33 towers in the Shop.

CONTROLS
--------
1-6 ............ pick a tower from your hotbar
Left click ..... place tower / select tower      (Shift+click keeps placing)
Right click .... cancel placement / deselect
Right drag ..... pan camera (top view) / look around (free camera)
WASD / arrows .. move camera        Mouse wheel ..... zoom (free cam: fly speed)
Q / E .......... rotate top camera (free cam: down / up)
C .............. switch Top view <-> Free camera     H ..... reset camera
U / X / T / F .. upgrade / sell (press twice) / cycle targeting / tower ability
Space .......... start / skip wave        Enter ..... chat        V ..... quick-chat wheel
G (or Alt+click) ping a spot for your teammates      Esc ..... menu

LAN CO-OP (up to 4 players)
---------------------------
Everyone must be on the same network (Wi-Fi or wired).
Host: Multiplayer -> Host Game -> pick mode & map -> Create LAN Lobby.
Join: Multiplayer -> the host's game appears in the list automatically
      (or type the host's IP shown on their screen).
The first time you host, Windows will ask to let The Shape Road through the firewall.
Allow it on Private networks, otherwise friends can't connect.
Ports used: TCP 47821 (game), UDP 47820 (finding games).
To test on one PC, open the game twice - the second copy uses its own profile.

SAVE DATA
---------
Your profile (username, shards, towers, settings) is stored in
%APPDATA%\the-shape-road\

FOR DEVELOPMENT (source\ folder)
--------------------------------
npm run package ...... rebuild the exe into ..\Game
npm run dev .......... browser dev server at http://localhost:5173 (two tabs = LAN test)
npm run simtest -- <mode> <map> <tower,tower,...>   headless balance bot
Changelog lives in source\src\data\changelog.js
