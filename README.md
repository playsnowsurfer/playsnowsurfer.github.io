# Snowsurfer

A 3D snowboarding game for the browser, by Sai Tatipalli. Play it at https://snowsurfer.onrender.com

Ride alone, or press **Play together** and give your friends the party code. Nobody needs an account.

## Credits

Snowsurfer is based on [Snowbody](https://x.com/maxleiter/status/2135110195638628677), which Max Leiter made with Claude. The mountain, the rider and most of the game are his work. Added here: party codes, the Customize screen, and the pause, restart and start-screen buttons.

It also runs on three.js, Google's MediaPipe, the Jost* font, NVIDIA's FXAA and Trystero. Their licenses are in the game under Credits.

## What is where

`render.sh` puts together the small part of the game that runs at https://snowsurfer.onrender.com. The big files, all `.wasm` and `.webp`, come from here, so this project has to stay public. `party-server` is a little helper for players whose networks do not let them connect directly.
