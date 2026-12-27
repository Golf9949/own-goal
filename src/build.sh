#!/bin/sh
# Inlines sim, music and game into one self-contained page: ../index.html
cd "$(dirname "$0")" && node check-names.js && node check-score.js && node check-lesson.js && { cat <<'H'
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Own Goal</title>
<meta name="claude:search" content="Own Goal is a one-thumb arcade game. Slide to aim a looping boomerang as it returns, then let go as it lands to strike it back out faster through ink creatures, or hold still to catch it and bank your pot. Walk through a bamboo grove, a river and a bell temple, fell a giant in each, and carve your next weapon from it. Black ink and vermilion on paper, with a score that builds as you speed up. A timing, aiming and push-your-luck action game.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap">
<style>
html,body{height:100%;margin:0;background:#eef0ea;overflow:hidden;overscroll-behavior:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
canvas{display:block;width:100%;height:100%;touch-action:none}
</style></head><body><canvas id="c" aria-label="Own Goal game"></canvas>
<script>
H
grep -v "^if(typeof module" sim.js; grep -v "^if(typeof module" music.js; printf '{\n'; cat world.js game.js; printf '\n}\n'; printf '</script></body></html>\n'; } > ../index.html
