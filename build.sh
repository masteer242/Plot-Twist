#!/bin/sh
cd "$(dirname "$0")/src" && mkdir -p ../public && { cat head.html; echo '{ /* the whole game */
if(!window.THREE)document.getElementById("solo").textContent="Could not load the 3D library. Check your connection and reload.";else{'; cat data.js net.js gfx.js world.js body.js town.js audio.js game.js extra.js fun.js; echo '}}
</script>
</body>
</html>'; } > ../public/index.html
