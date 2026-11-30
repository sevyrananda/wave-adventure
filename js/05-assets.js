/* Pemuat aset sprite karakter
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   5. ASSET LOADER
   ------------------------------------------------------------------------ */
const assets = {
  charWave: new Image(),
  charExplain: new Image(),
  charExcited: new Image(),
  charThink: new Image(),
  charHoldBody: new Image(),
  charHoldSleeve: new Image(),
  charHandRope: new Image(),
  charHandSlinky: new Image(),
  loaded: {
    charWave: false,
    charExplain: false,
    charExcited: false,
    charThink: false,
    charHoldBody: false,
    charHoldSleeve: false,
    charHandRope: false,
    charHandSlinky: false,
  },
};

function loadAsset(key, src) {
  assets[key].onload = () => {
    assets.loaded[key] = true;
  };
  assets[key].src = src;
}

loadAsset('charWave', 'assets/character-wave.png');
loadAsset('charExplain', 'assets/character-explain.png');
loadAsset('charExcited', 'assets/character-excited.png');
loadAsset('charThink', 'assets/character-think.png');
loadAsset('charHoldBody', 'assets/character-hold-body.png?v=hd2');
loadAsset('charHoldSleeve', 'assets/character-hold-sleeve.png?v=hd4');
loadAsset('charHandRope', 'assets/character-hand-rope.png');
loadAsset('charHandSlinky', 'assets/character-hand-slinky.png');

// Posisi kanvas tangan pada Level 2 (dipakai untuk kawat penghubung ke lilitan pertama)
let longitudinalHandX = null;
