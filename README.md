# DOPA STICK — 20-second cinematic ad

A static, responsive HTML/CSS/JavaScript commercial that can be published directly
with GitHub Pages. Open `index.html` locally or enable Pages for the repository.

## Replaceable media

The page uses a locally stored live-action city time-lapse and synthesized
original audio. If the video cannot load, animated CSS stand-ins remain visible.
The foreground uses a CSS stand-in until isolated subject footage is added. To
replace the footage, add:

- `assets/city-time-lapse.webm` — city background. It plays independently at
  2.2× speed.
- `assets/subject-alpha.webm` — foreground subject footage with an alpha channel.
  It plays independently at 0.42× speed. Frame the isolated person against
  transparent pixels so the fast background remains visible.
- `dopa-stick-reference.jpg` — the supplied, unmodified product package image.
  It is used in both the product reveal and end card. The reference image was not
  present in the repository when this page was created; add it to the repository
  root to replace the clearly marked visual placeholder.

## Footage attribution

“Silence in the crowd” by Myousry6666, Wikimedia Commons, licensed under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Source: [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:Silence_in_the_crowd.webm).

Use footage and audio only when you have the rights to publish it. The soundtrack
and effects are synthesized in-browser and do not require external audio files.