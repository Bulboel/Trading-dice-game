/* v537 — Icônes harmonisées : les émojis affichés dans l'interface (carte, bague, parchemin, éclair, éléments, armes…) sont remplacés
   à l'affichage par des icônes au trait, de la couleur du texte qui les entoure, dans le style des icônes du menu des options.
   Rien ne change dans les données du jeu : seul le texte visible est transformé, comme le fait déjà la traduction anglaise
   (assets/i18n-v316.js). Les zones de saisie, les listes déroulantes et les dessins (SVG, plateau 3D) ne sont jamais touchés.
   HackeniaIcon(nom) renvoie aussi une icône à insérer directement (espace administrateur, boutons…). */
(function(root){'use strict';
const P={
 map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
 ring:'<circle cx="12" cy="15" r="6"/><path d="M9.5 6.5 12 4l2.5 2.5L12 9z"/>',
 scroll:'<path d="M6 4h12v13a3 3 0 0 1-3 3H7"/><path d="M6 4a2 2 0 0 0-2 2v1h2"/><path d="M7 20a2 2 0 0 1-2-2v-1h10v1a2 2 0 0 0 2 2"/><path d="M9 8h6M9 11h6M9 14h3"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 die:'<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.6" cy="8.6" r="1.2" class="f"/><circle cx="12" cy="12" r="1.2" class="f"/><circle cx="15.4" cy="15.4" r="1.2" class="f"/>',
 flame:'<path d="M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 .8 1.4 1.4 2 2 2 0-3 0-5.5 1-7.5z"/>',
 drop:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 wave:'<path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9 3.5l3 2 3-2M9 20.5l3-2 3 2M4 10.5l2.8-.9-.6-2.9M20 13.5l-2.8.9.6 2.9"/>',
 rock:'<path d="M3 18l3-7 4-3.5 5 1.5 4 3 2 6z"/><path d="M10 7.5 11 12l4.5-2.5M6 11l5 1"/>',
 statue:'<path d="M9 3h6l1 4-1 3 1 5H8l1-5-1-3z"/><path d="M5 21h14M7 18h10v3H7z"/>',
 tornado:'<path d="M3 5h18M5 9h14M7.5 13h9M9.5 17h5M11 21h2"/>',
 wind:'<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15z"/><path d="M5 19 14 10"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 7v10"/>',
 swords:'<path d="M5 3l10 10M19 3 9 13"/><path d="M4 3h1v1M20 3h-1v1M7 14l3 3M17 14l-3 3M3 21l5-5M21 21l-5-5"/>',
 dagger:'<path d="M20 4 10 14M20 4h-3l-8.5 8.5M20 4v3l-8.5 8.5"/><path d="M7.5 12.5l4 4M9 15l-5 5"/>',
 axe:'<path d="M5 21 16 8"/><path d="M13 5c3-3 7-2.5 8-1l-5 7c-2-.5-4-3.5-3-6z"/>',
 bow:'<path d="M6 3c8 2 13 7 15 15"/><path d="M6 3l15 15M4 20 14 10M4 20h4M4 20v-4"/>',
 orb:'<circle cx="12" cy="10" r="6"/><path d="M7 21h10l-1.5-4.5h-7z"/><path d="M9.5 8a3 3 0 0 1 2.5-2"/>',
 burst:'<path d="M12 2l2 6 6-3-3 6 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-6 6 3z"/>',
 chain:'<rect x="2.5" y="8.5" width="10" height="7" rx="3.5"/><rect x="11.5" y="8.5" width="10" height="7" rx="3.5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 storm:'<path d="M7 16a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a3.5 3.5 0 0 1-.5 7"/><path d="M12.5 12 10 16.5h3.5L11 21"/>',
 cloud:'<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9.5 17h5v4h-5z"/>',
 lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/>',
 swirl:'<path d="M12 12a1 1 0 0 1 1 1 2 2 0 0 1-2 2 3 3 0 0 1-3-3 4 4 0 0 1 4-4 5 5 0 0 1 5 5 6 6 0 0 1-6 6 7 7 0 0 1-7-7 8 8 0 0 1 8-8"/>',
 sparkles:'<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z"/><path d="M18.5 14.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
 gift:'<rect x="4" y="11" width="16" height="10" rx="1"/><path d="M3 8h18v3H3zM12 8v13"/><path d="M12 8c-1.5-3.5-6-4-6-1.5C6 8 10 8 12 8c2 0 6 0 6-1.5S13.5 4.5 12 8z"/>',
 bubble:'<circle cx="10" cy="13.5" r="6.5"/><circle cx="18.5" cy="5.5" r="2.5"/><path d="M6.5 12a3.5 3.5 0 0 1 3.5-3"/>',
 book:'<path d="M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6z"/><path d="M12 6v13.5"/>',
 chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-4 3.5-6 6.5-6s5.5 2 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .8 3.2 3 3.6 6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7.5 8-7.5s7 2.5 8 7.5"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
 masks:'<path d="M3 5c4 1 8 1 12 0v6a6 6 0 0 1-12 0z"/><path d="M6.5 8.5h1.5M10 8.5h1.5M7 12.5c1 1 3 1 4 0M16 9c2 .4 3.5.3 5-.3v5a6 6 0 0 1-7.5 5.8"/>',
 forward:'<path d="M3 6l8 6-8 6zM12 6l8 6-8 6z"/>',
 recycle:'<path d="M4.5 12a7.5 7.5 0 0 1 13.3-4.8M19.5 12a7.5 7.5 0 0 1-13.3 4.8"/><path d="M18 3v4.5h-4.5M6 21v-4.5h4.5"/>',
 gem:'<path d="M6 4h12l4 5-10 11L2 9z"/><path d="M2 9h20M9 4l3 16 3-16"/>',
 handshake:'<path d="M2 11l4-4 4 1.5L13 7l9 4"/><path d="M6 7v6l6 6 2.5-2.5M10.5 13.5l3.5 3.5M13 11l3.5 3.5M16 9l3 3"/>',
 tree:'<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>',
 flower:'<circle cx="12" cy="7" r="3"/><circle cx="16.8" cy="10.5" r="3"/><circle cx="15" cy="16" r="3"/><circle cx="9" cy="16" r="3"/><circle cx="7.2" cy="10.5" r="3"/><circle cx="12" cy="12" r="1.4" class="f"/>',
 castle:'<path d="M4 21V9h3V6h2v3h2V5h2v4h2V6h2v3h3v12z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/>',
 arena:'<ellipse cx="12" cy="8" rx="9" ry="3"/><path d="M3 8v8c0 1.7 4 3 9 3s9-1.3 9-3V8M7.5 10.6v8M12 11v8M16.5 10.6v8"/>',
 candle:'<path d="M9 10h6v11H9z"/><path d="M12 3c1.6 2 1.6 4 0 5-1.6-1-1.6-3 0-5z"/>',
 mug:'<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M5 8c-.5-2 1.5-3.5 3-2.5 1-2 4-2 5 0 1.5-.8 2.5.5 2 2.5"/>',
 volcano:'<path d="M3 21l6-11h6l6 11z"/><path d="M10 10l2 3 2-3M12 6V3M9.5 5.5 8 3.5M14.5 5.5 16 3.5"/>',
 mountain:'<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M6.8 11.6 9 13l2-2"/>',
 wand:'<path d="M4 20 15 9"/><path d="M17 3l.8 2.2L20 6l-2.2.8L17 9l-.8-2.2L14 6l2.2-.8z"/>',
 mushroom:'<path d="M3 12a9 7 0 0 1 18 0z"/><path d="M9 12v6a3 3 0 0 0 6 0v-6"/><circle cx="9" cy="8" r="1" class="f"/><circle cx="15" cy="8" r="1" class="f"/>',
 skull:'<path d="M5 11a7 7 0 0 1 14 0v4h-3v4H8v-4H5z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/><path d="M11 19v-2M13 19v-2"/>',
 demon:'<circle cx="12" cy="13.5" r="7"/><path d="M6.5 9 4 3.5l5 3.2M17.5 9 20 3.5l-5 3.2"/><path d="M9 12.5h.01M15 12.5h.01M9 16.5c2 1.5 4 1.5 6 0"/>',
 worm:'<path d="M3 15c2-4 4-4 6 0s4 4 6 0 3.5-4 6-2"/><circle cx="20" cy="11" r=".9" class="f"/>',
 dragon:'<path d="M4 19c3-1 5-4 5-7 0-3.5 2.5-6.5 6.5-6.5L21 7l-3 2 2 2-4 1c0 4.5-3.5 7.5-8.5 8.5z"/><circle cx="14.5" cy="8.5" r=".9" class="f"/>',
 paw:'<circle cx="6.5" cy="10" r="1.9"/><circle cx="10" cy="6" r="1.9"/><circle cx="14" cy="6" r="1.9"/><circle cx="17.5" cy="10" r="1.9"/><path d="M12 11c3 0 5 4 5 6.2 0 1.6-2 2.6-5 1.8-3 .8-5-.2-5-1.8 0-2.2 2-6.2 5-6.2z"/>',
 bird:'<path d="M3 14c4 0 6-3 9-3 2 0 3-3 6-3l3 2-3 1c0 5-4 9-11 8z"/><path d="M10 14.5 7 20"/>',
 fish:'<path d="M3 12c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2z"/><circle cx="8" cy="11" r=".9" class="f"/>',
 bug:'<ellipse cx="12" cy="14.5" rx="5" ry="6"/><circle cx="12" cy="7" r="2.5"/><path d="M12 9v11.5M9.5 5 8 3M14.5 5 16 3M7 12H3M7 16.5l-3 2M17 12h4M17 16.5l3 2"/>',
 butterfly:'<path d="M12 8v12"/><path d="M12 10C9 4 3 4 4 9s5 3 8 2zM12 10c3-6 9-6 8-1s-5 3-8 2zM12 13c-3 1-6 3-5 6s4-1 5-4zM12 13c3 1 6 3 5 6s-4-1-5-4z"/>',
 web:'<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/><path d="M12 6.5l4 1.5 2 4-2 4-4 1.5-4-1.5-2-4 2-4z"/>',
 ghost:'<path d="M6 20V10a6 6 0 0 1 12 0v10l-2-2-2 2-2-2-2 2-2-2z"/><circle cx="10" cy="10.5" r=".9" class="f"/><circle cx="14" cy="10.5" r=".9" class="f"/>',
 wizard:'<path d="M12 2 6 16h12z"/><path d="M3 19.5h18M10 9.5l2-1M13 12.5l2-1"/>',
 face:'<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9 15c2 1.5 4 1.5 6 0"/>',
 hourglass:'<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"/>',
 pen:'<path d="M4 20l3-1 11-11-2-2L5 17z"/><path d="M14 6l3-3 4 4-3 3"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13 13l-4.5 2.5L11 11z"/>',
 clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
 warning:'<path d="M12 3 2 20h20z"/><path d="M12 10v4.5M12 17.2v.3"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
 scale:'<path d="M12 3v18M7 21h10M4 7h16"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
 hammer:'<path d="M13.5 3.5l6 6-3 3-6-6z"/><path d="M11.5 8.5 4 16a2 2 0 0 0 3 3l7.5-7.5"/>',
 broom:'<path d="M20 3 12 11"/><path d="M12 11c-3 0-6 3-7.5 9 6-1.5 9-4.5 9-7.5z"/><path d="M7.5 15.5l-2 3M9.5 17.5l-1 3"/>',
 needle:'<path d="M20 4 5 19"/><path d="M17.3 5.3 18.7 6.7"/><circle cx="18" cy="6" r="1.8"/>',
 fog:'<path d="M3 8h14M6 12h15M3 16h12M8 20h10"/>',
 grain:'<path d="M12 21V8"/><path d="M12 8c-2-1-3-3-2-5 2 1 3 3 2 5zM12 12c-2-1-4-1-5-3 2-1 4 0 5 3zM12 12c2-1 4-1 5-3-2-1-4 0-5 3zM12 16c-2-1-4-1-5-3 2-1 4 0 5 3zM12 16c2-1 4-1 5-3-2-1-4 0-5 3z"/>',
 moon:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
 party:'<path d="M3 21l5-14 9 9z"/><path d="M14 7l1-3M17 10l3-1M16.5 4.5l1 1M20 6.5l-1 1M7 12l5 5"/>',
 backpack:'<path d="M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9 4.5V3h6v1.5M9 14h6v4H9z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" class="f"/>',
 pin:'<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 headphones:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
 megaphone:'<path d="M3 10v4h4l9 5V5L7 10z"/><path d="M19 9a4 4 0 0 1 0 6M7 14l1.5 6"/>',
 thumbdown:'<path d="M10 14v4.5a2 2 0 0 0 4 0l1-4.5h4a2 2 0 0 0 2-2l-1-6a2 2 0 0 0-2-2H8v10z"/><path d="M4 4h4v10H4z"/>',
 offline:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M3 3l18 18"/>',
 robot:'<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4.5V8M9 13h.01M15 13h.01M9.5 16h5"/><circle cx="12" cy="3.5" r="1"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 cards:'<rect x="2.5" y="6" width="11" height="15" rx="2" transform="rotate(-10 8 13.5)"/><rect x="10" y="3" width="11" height="15" rx="2"/>',
 fountain:'<path d="M4 17h16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 17V8M12 8c-2-3-5-3-6 0M12 8c2-3 5-3 6 0M12 4v4"/>',
 pumpkin:'<ellipse cx="12" cy="14" rx="8" ry="6.5"/><path d="M12 7.5V4l2-1M9 8c-1 3-1 9 0 12M15 8c1 3 1 9 0 12"/>',
 lantern:'<path d="M8 6h8l1 3v6l-1 3H8l-1-3V9z"/><path d="M12 3v3M12 18v3M7 12h10"/>',
 sunrise:'<path d="M3 18h18M6 21h12M7 18a5 5 0 0 1 10 0"/><path d="M12 6v4M5.5 10l2 2M18.5 10l-2 2"/>',
 knot:'<path d="M3 8c4 0 6 8 10 8s6-4 8-4M3 16c4 0 6-8 10-8s6 4 8 4"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 sleep:'<path d="M4 6h6l-6 7h6M14 10h5l-5 6h5"/>',
 chart:'<path d="M4 20h16M6.5 20v-7M11.5 20V6M16.5 20v-10"/>',
 staff:'<path d="M12 21V7"/><path d="M12 7c-2 0-3-1.5-3-3s1.5-2 3-2 3 .5 3 2-1 3-3 3z"/>',
 hands:'<path d="M12 21V11l-3-6-1 1v6l-3 4M12 21V11l3-6 1 1v6l3 4"/>',
 home:'<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
 eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7c1.8 0 3.4-.6 4.8-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 logout:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
 coin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/>',
 send:'<path d="M3 11l18-8-8 18-2-8z"/><path d="M11 13 21 3"/>',
 dot:'<circle cx="12" cy="12" r="6" class="f"/>',
};
/* Émoji → icône. Les symboles typographiques (✓ ✦ ★ → ♪…) restent tels quels : ils suivent déjà la police du jeu. */
const E={'🗺':'map','💍':'ring','📜':'scroll','🧻':'scroll','⚡':'bolt','🎲':'die','🔥':'flame','♨':'flame','💧':'drop','🌊':'wave','❄':'snow','🧊':'snow',
 '🪨':'rock','🗿':'statue','⛰':'mountain','🏔':'mountain','🌪':'tornado','💨':'wind','🌫':'fog','🍃':'leaf','🍂':'leaf','🍁':'leaf','🌱':'leaf','🌾':'grain',
 '🛡':'shield','⚔':'swords','🗡':'dagger','🪓':'axe','🏹':'bow','🔮':'orb','💥':'burst','⛓':'chain','🪤':'chain','👁':'eye','⛈':'storm','🌩':'storm','☁':'cloud',
 '🏆':'trophy','🏅':'trophy','🔒':'lock','🌀':'swirl','✨':'sparkles','🌌':'sparkles','🧚':'wand','🪄':'wand','🎁':'gift','🫧':'bubble','📖':'book','📚':'book',
 '💬':'chat','👥':'users','🧔':'user','🤸':'user','💅':'user','👊':'hands','✋':'hands','🙏':'hands','⭐':'star','❤':'heart','💛':'heart','💚':'heart','♡':'heart',
 '🎭':'masks','⏩':'forward','♻':'recycle','🔁':'recycle','💎':'gem','🤝':'handshake','🌲':'tree','🌳':'tree','🎄':'tree','🌸':'flower','🪷':'flower',
 '🏰':'castle','🏘':'castle','🏟':'arena','🕯':'candle','🍺':'mug','🌋':'volcano','🍄':'mushroom','☠':'skull','💀':'skull','👹':'demon','👺':'demon','😈':'demon',
 '🪱':'worm','🐍':'worm','🐲':'dragon','🦖':'dragon','🦎':'dragon','🐺':'paw','🐻':'paw','🦊':'paw','🐯':'paw','🦁':'paw','🐂':'paw','🐴':'paw','🦄':'paw','🐀':'paw',
 '🐇':'paw','🐘':'paw','🦏':'paw','🐢':'paw','🐾':'paw','🦆':'bird','🦅':'bird','🐦':'bird','🐥':'bird','🦜':'bird','🦢':'bird','🐧':'bird','🐟':'fish','🦈':'fish','🐙':'fish',
 '🐞':'bug','🐝':'bug','🐜':'bug','🕷':'bug','🦋':'butterfly','🕸':'web','👻':'ghost','🧙':'wizard','🤧':'face','🤖':'robot','⏳':'hourglass','✒':'pen','🧭':'compass',
 '📋':'clipboard','⚠':'warning','🚧':'warning','✅':'check','⚖':'scale','🛠':'hammer','⚒':'hammer','🔨':'hammer','⛏':'hammer','🧹':'broom','🪡':'needle','🧶':'needle',
 '🌙':'moon','🎉':'party','🎒':'backpack','🎯':'target','📍':'pin','🎶':'music','🎵':'music','🎧':'headphones','📣':'megaphone','👎':'thumbdown','📴':'offline',
 '🌐':'globe','💡':'bulb','✉':'mail','📨':'mail','🎴':'cards','⛲':'fountain','🎃':'pumpkin','🏮':'lantern','🌅':'sunrise','🪢':'knot','🧣':'knot','📦':'box',
 '🔔':'bell','💤':'sleep','📊':'chart','🦯':'staff','🏠':'home','⚙':'gear','🕐':'clock','👑':'crown','🪙':'coin','💰':'coin','🟢':'dot','🟠':'dot'};
const DOT={'🟢':'#4ade80','🟠':'#fb923c'};
function icon(name,cls=''){const p=P[name];if(!p)return '';return `<svg class="hk-ico hk-ico-${name}${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`}
const keys=Object.keys(E).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
const RE=new RegExp('(?:'+keys.join('|')+')\\uFE0F?','gu'),TEST=new RegExp(RE.source,'u');
function nameOf(e){return E[e.replace(/️/g,'')]||null}
/* Texte → HTML avec icônes (pour du code qui construit son propre HTML). */
function html(text){return String(text).replace(RE,m=>{const n=nameOf(m);return n?iconFor(m,n):m})}
function iconFor(m,n){const k=m.replace(/️/g,'');return DOT[k]?icon('dot').replace('<svg ',`<svg style="color:${DOT[k]}" `):icon(n)}
const api={icon,html,has:t=>TEST.test(String(t||'')),nameOf,names:()=>Object.keys(P),map:E};
root.HackeniaIcon=icon;root.HackeniaIcons=api;if(typeof module!=='undefined')module.exports=api;
if(typeof document==='undefined'||!root.MutationObserver)return;

/* ——— Remplacement à l'affichage ——— */
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION','OPTGROUP','NOSCRIPT','CODE','PRE','TITLE','CANVAS']);
function skip(el){for(let e=el;e&&e!==document.body;e=e.parentElement){if(SKIP.has(e.tagName)||e.isContentEditable||e.namespaceURI==='http://www.w3.org/2000/svg'||e.hasAttribute?.('data-keep-emoji'))return true}return false}
function swap(node){const t=node.nodeValue;if(!t||!TEST.test(t)||!node.parentElement||skip(node.parentElement))return;
 const frag=document.createDocumentFragment();let last=0;RE.lastIndex=0;let m,changed=false;
 while((m=RE.exec(t))){const n=nameOf(m[0]);if(!n)continue;if(m.index>last)frag.append(t.slice(last,m.index));
  const tpl=document.createElement('template');tpl.innerHTML=iconFor(m[0],n);frag.append(tpl.content);last=m.index+m[0].length;changed=true}
 if(!changed)return;if(last<t.length)frag.append(t.slice(last));node.parentNode.replaceChild(frag,node)}
function scan(rootNode){if(rootNode.nodeType===3){swap(rootNode);return}if(rootNode.nodeType!==1||skip(rootNode))return;
 const w=document.createTreeWalker(rootNode,NodeFilter.SHOW_TEXT),list=[];let n;while((n=w.nextNode()))if(TEST.test(n.nodeValue||''))list.push(n);list.forEach(swap)}
const pending=new Set();let queued=false;
/* Après la traduction anglaise (qui travaille sur le texte complet, émojis compris) : petit délai avant de découper le texte. */
const flush=()=>{queued=false;const list=[...pending];pending.clear();for(const n of list)if(n.isConnected)scan(n)};
const queue=n=>{pending.add(n);if(!queued){queued=true;setTimeout(()=>requestAnimationFrame(flush),root.HackeniaI18n?.lang==='en'?60:0)}};
function start(){scan(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.target.namespaceURI==='http://www.w3.org/2000/svg')continue;/* dés animés en SVG : rien à traduire */if(m.type==='characterData')queue(m.target);else m.addedNodes.forEach(queue)}})
 .observe(document.body,{childList:true,subtree:true,characterData:true})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})(typeof window!=='undefined'?window:globalThis);
