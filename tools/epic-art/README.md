Scripts that cut the Epic art (DECISIONS #156). Run from this folder with python3 (Pillow, numpy, scipy, opencv).
- cut.py + cut3.py + mk.py: the 12 Codex pieces (04_Assets/incoming/6_codex/codex-piece-*.png) -> public/art/pieces/E/{w,b}{K,Q,R,B,N,P}.webp.
  White pieces: colour key on the navy; black pieces: GrabCut with a mirror (body-of-revolution) clean-up; knights are not mirrored.
- faces.py + crop.json: the 8 face sheets (04_Assets/incoming/5_epic/) -> public/art/epic/<bot>-face{,-win,-bow}.webp, round 192 px.
- Banners: resized to 1200 and 600 px wide WebP in public/art/banners/ with Pillow (see DECISIONS #156).
Paths inside the scripts point at this machine's Work Space; edit SRC/OUT if it moves.
