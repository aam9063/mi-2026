#!/bin/sh
# X admite GIF de hasta 15 MB en la web y 5 MB en el móvil
g() { ffmpeg -v error -y -i out/mi-2026.mp4 -filter_complex "fps=$2,scale=$3:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=$4:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" -loop 0 "out/$1"; }
g mi-2026-3d.gif 10 560 144; g mi-2026-3d-movil.gif 8 350 80
