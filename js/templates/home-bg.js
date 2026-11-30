/* Template HTML terpisah (tetap jalan di file:// tanpa server) */
'use strict';
(() => {
  const el = document.getElementById('home-bg-mount');
  if (el) el.outerHTML = `
      <svg class="home-bg-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="homeSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4FAEF0" />
            <stop offset="55%" stop-color="#92D4FA" />
            <stop offset="100%" stop-color="#E2F4FF" />
          </linearGradient>
          <radialGradient id="homeSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFBE0" stop-opacity="0.95" />
            <stop offset="45%" stop-color="#FFE793" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#FFE793" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="homeHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A8DF8E" />
            <stop offset="100%" stop-color="#7EC464" />
          </linearGradient>
          <linearGradient id="homeMeadowFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#9BE063" />
            <stop offset="100%" stop-color="#74BE44" />
          </linearGradient>
          <linearGradient id="homeMeadowNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#87CC52" />
            <stop offset="100%" stop-color="#5AA838" />
          </linearGradient>
          <linearGradient id="homeRiverGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#60B8F2" />
            <stop offset="55%" stop-color="#3B9AE1" />
            <stop offset="100%" stop-color="#2777BD" />
          </linearGradient>
          <linearGradient id="homeCliffRock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A8704A" />
            <stop offset="52%" stop-color="#8D5B3C" />
            <stop offset="100%" stop-color="#653E25" />
          </linearGradient>
          <linearGradient id="homeCliffGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#AAE66B" />
            <stop offset="100%" stop-color="#65B542" />
          </linearGradient>
          <linearGradient id="waveRibbonGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0" />
            <stop offset="25%" stop-color="#FFFFFF" stop-opacity="0.72" />
            <stop offset="75%" stop-color="#D7F1FF" stop-opacity="0.72" />
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- Langit Cerah + Cahaya Matahari Lembut -->
        <rect width="1280" height="720" fill="url(#homeSkyGrad)" />
        <circle cx="1110" cy="110" r="195" fill="url(#homeSunGlow)" />
        <circle cx="1110" cy="110" r="42" fill="#FFFDF0" opacity="0.92" />
        <g opacity="0.16" fill="#FFFCE0">
          <polygon points="1110,110 740,520 860,520" />
          <polygon points="1110,110 920,540 1020,540" />
          <polygon points="1110,110 520,470 610,470" />
        </g>

        <!-- Awan Kartun Berlapis -->
        <g class="svg-cloud svg-cloud--1">
          <path
            d="M24,124 C24,94 54,76 84,82 C98,50 144,44 168,70 C198,64 226,86 220,116 C236,124 230,144 208,144 L36,144 C18,144 14,130 24,124 Z"
            fill="#FFFFFF" opacity="0.94" />
        </g>
        <g class="svg-cloud svg-cloud--2">
          <path
            d="M430,86 C430,62 454,48 478,54 C494,24 542,18 566,44 C594,38 620,56 614,84 C628,92 622,108 602,108 L442,108 C428,108 424,94 430,86 Z"
            fill="#FFFFFF" opacity="0.9" />
        </g>
        <g class="svg-cloud svg-cloud--3">
          <path
            d="M845,152 C845,124 872,106 902,112 C918,80 966,74 992,100 C1022,94 1050,116 1044,144 C1060,152 1054,172 1032,172 L858,172 C842,172 838,158 845,152 Z"
            fill="#FFFFFF" opacity="0.9" />
        </g>

        <!-- Gugusan Awan Kumulus Cakrawala -->
        <path d="M0,430 C44,344 134,332 192,388 C236,358 294,370 326,412 L326,446 L0,446 Z" fill="#EDF8FF"
          opacity="0.9" />
        <path d="M900,446 C936,368 1008,338 1072,346 C1110,276 1206,242 1280,262 L1280,446 Z" fill="#F4FAFF"
          opacity="0.92" />

        <!-- Perbukitan 3 Lapis untuk Kedalaman Atmosfer -->
        <path d="M0,420 Q290,368 580,408 T1280,382 L1280,720 L0,720 Z" fill="url(#homeHillBack)" />
        <path d="M0,444 Q350,414 700,438 T1280,426 L1280,720 L0,720 Z" fill="url(#homeMeadowFar)" stroke="#529434"
          stroke-width="2.4" />

        <!-- Pita Gelombang Cahaya Halus (Motif Khas Wave Adventure) -->
        <path class="home-wave-ribbon" d="M-40,398 Q120,342 280,398 T600,398 T920,398 T1240,398 T1360,398" fill="none"
          stroke="url(#waveRibbonGrad)" stroke-width="7" stroke-linecap="round" />
        <path class="home-wave-ribbon home-wave-ribbon--2"
          d="M-40,412 Q120,456 280,412 T600,412 T920,412 T1240,412 T1360,412" fill="none" stroke="url(#waveRibbonGrad)"
          stroke-width="3.5" stroke-linecap="round" opacity="0.7" />

        <!-- Sungai Biru Berkelok + Riak Beranimasi -->
        <path
          d="M0,504 C310,488 640,524 980,506 C1120,498 1210,494 1280,498 L1280,564 C1140,572 950,578 720,568 C440,556 210,552 0,560 Z"
          fill="#9A6E47" stroke="#2C1E16" stroke-width="2.2" />
        <path
          d="M0,514 C310,498 640,534 980,516 C1120,508 1210,504 1280,508 L1280,556 C1140,564 950,570 720,560 C440,548 210,544 0,552 Z"
          fill="url(#homeRiverGrad)" />
        <g class="svg-river-ripples" stroke="#FFFFFF" stroke-linecap="round" opacity="0.68">
          <line x1="360" y1="532" x2="465" y2="532" stroke-width="3" />
          <line x1="590" y1="546" x2="710" y2="546" stroke-width="2.5" />
          <line x1="810" y1="528" x2="930" y2="528" stroke-width="3" />
          <line x1="1040" y1="544" x2="1165" y2="544" stroke-width="2.5" />
        </g>

        <!-- Hamparan Rumput Depan -->
        <path d="M0,556 C290,546 580,564 910,570 C1090,574 1196,562 1280,556 L1280,720 L0,720 Z"
          fill="url(#homeMeadowNear)" stroke="#46842B" stroke-width="2.5" />

        <!-- Partikel Cahaya Melayang Halus -->
        <g class="home-sparkles" fill="#FFFDF0">
          <circle cx="385" cy="240" r="4" opacity="0.75" />
          <circle cx="445" cy="310" r="3" opacity="0.6" />
          <circle cx="960" cy="260" r="4.5" opacity="0.7" />
          <circle cx="1160" cy="340" r="3.5" opacity="0.65" />
        </g>

        <!-- Tebing Panggung Karakter di Sisi Kiri (Lebih Luas & Prominent) -->
        <g id="home-left-cliff">
          <path d="M-12,482 C24,442 82,452 96,492 C122,494 134,520 120,544 L-12,544 Z" fill="#4D8C32" stroke="#2C1E16"
            stroke-width="3" />
          <path d="M-10,544 L436,544 C448,604 416,668 388,726 L-10,726 Z" fill="url(#homeCliffRock)" stroke="#2C1E16"
            stroke-width="3.4" />
          <path d="M236,560 L218,644 L248,722 L388,722 C416,664 442,604 432,556 Z" fill="#72472C" opacity="0.52" />
          <path d="M132,572 L118,636 L136,718" fill="none" stroke="#2C1E16" stroke-width="2.5" opacity="0.4"
            stroke-linecap="round" />
          <path d="M308,570 L294,648 L314,718" fill="none" stroke="#2C1E16" stroke-width="2.5" opacity="0.4"
            stroke-linecap="round" />

          <!-- Lapisan Rumput Tebing -->
          <path
            d="M-10,538 C92,506 294,506 444,542 C458,562 434,582 404,574 C382,590 338,592 314,574 C276,594 214,592 184,574 C138,594 62,592 -10,572 Z"
            fill="url(#homeCliffGrass)" stroke="#2C1E16" stroke-width="3.4" stroke-linejoin="round" />

          <!-- Semak Daun Organik Cel-Shaded -->
          <path d="M366,724 C362,670 402,640 444,654 C464,618 522,622 538,662 C572,660 598,690 590,724 Z" fill="#4E9133"
            stroke="#2C1E16" stroke-width="3" />
          <path d="M386,724 C386,686 414,666 446,674 C466,648 506,650 522,678 C550,678 566,698 562,724 Z"
            fill="#6BB346" />

          <!-- Dedaunan & Bunga Liar -->
          <path d="M10,724 Q28,648 70,620 Q56,676 66,724 Z" fill="#4F8F34" stroke="#2C1E16" stroke-width="2.5" />
          <path d="M54,724 Q88,642 140,630 Q112,684 122,724 Z" fill="#68B944" stroke="#2C1E16" stroke-width="2.5" />
          <g stroke="#2C1E16" stroke-width="1.8">
            <g transform="translate(64,592)">
              <circle cx="-7" cy="0" r="6" fill="#FFE066" />
              <circle cx="7" cy="0" r="6" fill="#FFE066" />
              <circle cx="0" cy="-7" r="6" fill="#FFE066" />
              <circle cx="0" cy="7" r="6" fill="#FFE066" />
              <circle cx="0" cy="0" r="4.5" fill="#F59E0B" />
            </g>
            <g transform="translate(86,658)">
              <circle cx="-8" cy="-2" r="6.5" fill="#FFB3C6" />
              <circle cx="8" cy="-2" r="6.5" fill="#FFB3C6" />
              <circle cx="0" cy="-9" r="6.5" fill="#FFB3C6" />
              <circle cx="-5" cy="7" r="6.5" fill="#FFB3C6" />
              <circle cx="5" cy="7" r="6.5" fill="#FFB3C6" />
              <circle cx="0" cy="0" r="4.8" fill="#FFD659" />
            </g>
            <g transform="translate(182,664)">
              <circle cx="-6" cy="0" r="5.5" fill="#CBA6F7" />
              <circle cx="6" cy="0" r="5.5" fill="#CBA6F7" />
              <circle cx="0" cy="-6" r="5.5" fill="#CBA6F7" />
              <circle cx="0" cy="6" r="5.5" fill="#CBA6F7" />
              <circle cx="0" cy="0" r="3.8" fill="#FFD659" />
            </g>
            <g transform="translate(358,546)">
              <circle cx="-4" cy="0" r="4" fill="#FFFFFF" />
              <circle cx="4" cy="0" r="4" fill="#FFFFFF" />
              <circle cx="0" cy="-4" r="4" fill="#FFFFFF" />
              <circle cx="0" cy="4" r="4" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="2.6" fill="#FFD659" />
            </g>
          </g>

          <!-- Karakter Utama Wave Adventure Menapak Mantap di Tebing Kiri -->
          <g class="svg-hero-group">
            <!-- Bayangan kontak (contact shadow) dua lapis tepat di bawah sol sepatu -->
            <ellipse cx="236" cy="548" rx="84" ry="15" fill="#1F4A12" opacity="0.24" />
            <ellipse cx="236" cy="549" rx="64" ry="9" fill="#183A0D" opacity="0.46" />
            <image href="assets/character-wave.png" x="136" y="176" width="204" height="374"
              preserveAspectRatio="xMidYMax meet" />
          </g>
        </g>
      </svg>
`;
})();
