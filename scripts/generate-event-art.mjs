import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cardsPath = path.join(root, "src", "cards.json");
const outputDir = path.join(root, "public", "images", "events");
const cards = JSON.parse(fs.readFileSync(cardsPath, "utf8"));

const escapeXml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const radialLines = (cx, cy, inner, outer, count, attrs) =>
  Array.from({ length: count }, (_, index) => {
    const angle = (Math.PI * 2 * index) / count;
    const x1 = (cx + Math.cos(angle) * inner).toFixed(1);
    const y1 = (cy + Math.sin(angle) * inner).toFixed(1);
    const x2 = (cx + Math.cos(angle) * outer).toFixed(1);
    const y2 = (cy + Math.sin(angle) * outer).toFixed(1);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" ${attrs}/>`;
  }).join("");

const motifs = {
  wall: ({ light, accent, variant }) => `
    <circle cx="512" cy="126" r="38" fill="${accent}" opacity=".9"/>
    <g fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="9" stroke-linejoin="round">
      <rect x="174" y="160" width="118" height="68" rx="4"/>
      <rect x="306" y="160" width="118" height="68" rx="4"/>
      <rect x="132" y="244" width="118" height="68" rx="4"/>
      <rect x="264" y="244" width="118" height="68" rx="4"/>
      <rect x="396" y="244" width="96" height="68" rx="4"/>
    </g>
    <path d="M124 326H500" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
    ${
      variant === "broken"
        ? `<g stroke="${accent}" stroke-width="8" stroke-linecap="round"><path d="M232 142l-26-30M244 142l12-44M232 142l42-26M408 142l26-30M408 142l-10-42"/></g>`
        : `<path d="M470 124V86M430 86h100M450 86v32" stroke="${light}" stroke-width="7" stroke-linecap="round" opacity=".7"/>`
    }
  `,

  cosmos: ({ light, accent }) => `
    <circle cx="320" cy="230" r="78" fill="${accent}" opacity=".9"/>
    <path d="M246 198c30-24 66-34 104-28" fill="none" stroke="${light}" stroke-width="9" stroke-linecap="round" opacity=".55"/>
    <ellipse cx="320" cy="230" rx="196" ry="72" fill="none" stroke="${light}" stroke-width="8" opacity=".75" transform="rotate(-18 320 230)"/>
    <ellipse cx="320" cy="230" rx="160" ry="56" fill="none" stroke="${accent}" stroke-width="6" opacity=".8" transform="rotate(32 320 230)"/>
    <circle cx="506" cy="180" r="11" fill="${light}"/>
    <circle cx="132" cy="270" r="8" fill="${accent}"/>
    <circle cx="166" cy="140" r="5" fill="${light}"/>
    <circle cx="498" cy="300" r="6" fill="${light}"/>
  `,

  flight: ({ light, accent }) => `
    <circle cx="142" cy="238" r="26" fill="${accent}" opacity=".9"/>
    <g fill="${accent}" fill-opacity=".24" stroke="${light}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
      <path d="M168 238h300"/>
      <path d="M210 210h212l-34 34H188z"/>
      <path d="M196 220l82-72h52l-46 60M352 220l86-72h52l-42 72"/>
      <path d="M180 286h284M236 286l-16 54M380 286l18 54"/>
    </g>
    <path d="M148 342c70-18 130-18 190 0s120 18 174 0" fill="none" stroke="${light}" stroke-width="5" opacity=".35"/>
  `,

  compass: ({ light, accent, bg2 }) => `
    <circle cx="320" cy="220" r="118" fill="none" stroke="${light}" stroke-width="9"/>
    <circle cx="320" cy="220" r="86" fill="none" stroke="${light}" stroke-width="4" opacity=".4"/>
    <path d="M320 112l30 78 78 30-78 30-30 78-30-78-78-30 78-30z" fill="${accent}" fill-opacity=".88" stroke="${light}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="320" cy="220" r="16" fill="${bg2}" stroke="${light}" stroke-width="7"/>
    <path d="M92 350c42-28 82-28 124 0s84 28 126 0 84-28 126 0 84 28 126 0" fill="none" stroke="${light}" stroke-width="8" stroke-linecap="round" opacity=".7"/>
  `,

  columns: ({ light, accent }) => `
    <path d="M126 326h388" stroke="${light}" stroke-width="11" stroke-linecap="round"/>
    <path d="M132 158h376l-64-62H196z" fill="${light}" fill-opacity=".17" stroke="${light}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M178 176h284" stroke="${accent}" stroke-width="11" stroke-linecap="round"/>
    <g fill="${light}" fill-opacity=".14" stroke="${light}" stroke-width="8">
      <rect x="176" y="184" width="46" height="122"/>
      <rect x="257" y="184" width="46" height="122"/>
      <rect x="338" y="184" width="46" height="122"/>
      <rect x="418" y="184" width="46" height="122"/>
    </g>
    <path d="M150 342h340" stroke="${accent}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
  `,

  skyline: ({ light, accent }) => `
    <g fill="${light}" fill-opacity=".15" stroke="${light}" stroke-width="9" stroke-linejoin="round">
      <rect x="220" y="148" width="62" height="178" rx="6"/>
      <rect x="358" y="148" width="62" height="178" rx="6"/>
      <path d="M126 326v-68h42v68M472 326v-92h42v92M110 326h420"/>
    </g>
    <circle cx="320" cy="232" r="38" fill="${accent}" opacity=".86"/>
    <path d="M252 126l68-66 68 66M320 60V34" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
    <path d="M160 344h320" stroke="${light}" stroke-width="6" stroke-linecap="round" opacity=".3"/>
  `,

  liner: ({ light, accent }) => `
    <g fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="9" stroke-linejoin="round">
      <path d="M150 270h332l-58 82H214z"/>
      <path d="M220 270v-52h58v52M282 270V150h64v120M350 270v-68h58v68M278 150V112h52v38"/>
    </g>
    <path d="M310 118V82M310 82l46 12-46 16" fill="${accent}" stroke="${accent}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M88 366c44-26 84-26 128 0s84 26 128 0 84-26 128 0 84 26 128 0" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
    <path d="M112 332c34-18 66-18 100 0s66 18 100 0 66-18 100 0 66 18 100 0" fill="none" stroke="${light}" stroke-width="6" opacity=".42"/>
  `,

  rings: ({ light, accent }) => `
    <circle cx="320" cy="228" r="116" fill="none" stroke="${accent}" stroke-width="14" opacity=".82"/>
    <circle cx="320" cy="228" r="78" fill="none" stroke="${light}" stroke-width="9" opacity=".64"/>
    <circle cx="320" cy="228" r="42" fill="${accent}" fill-opacity=".48"/>
    <g fill="${accent}">
      <circle cx="146" cy="136" r="11"/><circle cx="494" cy="140" r="11"/>
      <circle cx="146" cy="314" r="9"/><circle cx="494" cy="314" r="9"/>
      <circle cx="112" cy="226" r="7"/><circle cx="528" cy="226" r="7"/>
    </g>
  `,

  flag: ({ light, accent }) => `
    <path d="M216 336V106" stroke="${light}" stroke-width="12" stroke-linecap="round"/>
    <path d="M216 124c72-40 134 40 208 0v118c-74 40-136-40-208 0z" fill="${accent}" fill-opacity=".9" stroke="${light}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M320 184l12 24 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4z" fill="${light}" opacity=".92"/>
    <path d="M164 346h312" stroke="${light}" stroke-width="7" stroke-linecap="round" opacity=".5"/>
  `,

  flask: ({ light, accent }) => `
    <path d="M270 116h100M290 116v84l-86 142c-11 18 2 40 23 40h186c21 0 34-22 23-40l-86-142v-84" fill="${accent}" fill-opacity=".17" stroke="${light}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M232 296h176" stroke="${accent}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="286" cy="262" r="12" fill="${accent}"/>
    <circle cx="338" cy="242" r="9" fill="${light}"/>
    <circle cx="372" cy="278" r="7" fill="${accent}"/>
    <path d="M302 104h36" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
  `,

  book: ({ light, accent }) => `
    <path d="M320 168c-55-30-118-36-174-18v182c56-18 119-12 174 18 55-30 118-36 174-18V150c-56-18-119-12-174 18z" fill="${accent}" fill-opacity=".18" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M320 168v182M190 194c35-4 68 2 95 12M190 229c35-4 68 2 95 12M355 206c27-10 60-16 95-12M355 241c27-10 60-16 95-12" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round" opacity=".75"/>
    <path d="M448 104l-68 104 40 8z" fill="${accent}" stroke="${light}" stroke-width="5" stroke-linejoin="round"/>
  `,

  moon: ({ light, accent }) => `
    <circle cx="320" cy="230" r="112" fill="${accent}" fill-opacity=".88"/>
    <circle cx="282" cy="192" r="22" fill="${light}" fill-opacity=".26"/>
    <circle cx="356" cy="258" r="31" fill="${light}" fill-opacity=".2"/>
    <circle cx="286" cy="286" r="13" fill="${light}" fill-opacity=".24"/>
    <path d="M114 330c82-34 132-34 206 0s124 34 206 0" fill="none" stroke="${light}" stroke-width="8" stroke-linecap="round" opacity=".58"/>
    <g fill="${light}"><circle cx="152" cy="132" r="6"/><circle cx="476" cy="120" r="8"/><circle cx="506" cy="190" r="4"/></g>
  `,

  harbor: ({ light, accent }) => `
    <path d="M104 340h432" stroke="${light}" stroke-width="9" stroke-linecap="round"/>
    <path d="M150 278h342l-48 62H198z" fill="${light}" fill-opacity=".17" stroke="${light}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M222 278v-78M398 278v-78M192 214h74M368 214h74" stroke="${light}" stroke-width="8" stroke-linecap="round"/>
    <path d="M320 118v160M320 128c48 20 78 54 86 100h-86z" fill="${accent}" fill-opacity=".84" stroke="${accent}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M104 362c42-24 82-24 124 0s84 24 126 0 84-24 126 0 56 20 86 0" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
  `,

  scroll: ({ light, accent }) => `
    <path d="M174 142h292v190H174z" fill="${accent}" fill-opacity=".2" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M174 142c-28 0-32 36 0 42M466 142c28 0 32 36 0 42M174 332c-28 0-32-36 0-42M466 332c28 0 32-36 0-42" fill="none" stroke="${light}" stroke-width="8"/>
    <path d="M218 196h176M218 228h208M218 260h150" stroke="${light}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    <circle cx="410" cy="288" r="34" fill="${accent}" stroke="${light}" stroke-width="6"/>
    <path d="M410 268v40M390 288h40" stroke="${light}" stroke-width="5" stroke-linecap="round"/>
  `,

  press: ({ light, accent, bg2 }) => `
    <circle cx="320" cy="218" r="112" fill="none" stroke="${light}" stroke-width="10" stroke-dasharray="34 12"/>
    <circle cx="320" cy="218" r="56" fill="${accent}" opacity=".92"/>
    <circle cx="320" cy="218" r="20" fill="${bg2}" stroke="${light}" stroke-width="8"/>
    <rect x="188" y="298" width="264" height="40" rx="8" fill="${light}" fill-opacity=".18" stroke="${light}" stroke-width="9"/>
    <path d="M228 354h184M258 382h124" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
  `,

  sails: ({ light, accent }) => `
    <path d="M168 302h310l-44 56H212z" fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M262 300V112M368 300V142M262 134c-50 40-64 92-52 152h52zM368 160c58 30 82 78 70 140h-70z" fill="${accent}" fill-opacity=".72" stroke="${light}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M96 374c42-24 82-24 124 0s84 24 126 0 84-24 126 0 56 18 84 0" fill="none" stroke="${light}" stroke-width="8" stroke-linecap="round" opacity=".68"/>
  `,

  fortress: ({ light, accent }) => `
    <path d="M170 326V154h48v38h48v-38h48v38h48v-38h48v38h40v134z" fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M278 326v-72c0-48 76-48 76 0v72" fill="${accent}" fill-opacity=".42" stroke="${light}" stroke-width="9"/>
    <path d="M132 326h368" stroke="${light}" stroke-width="10" stroke-linecap="round"/>
    <path d="M488 170c14-36 44-52 82-42-22 12-33 30-36 58-16-10-30-16-46-16z" fill="${accent}" stroke="${accent}" stroke-width="6" stroke-linejoin="round"/>
  `,

  shield: ({ light, accent, bg2 }) => `
    <path d="M320 104l154 48v116c0 88-62 144-154 174-92-30-154-86-154-174V152z" fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M210 160l220 212M430 160 210 372" stroke="${accent}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="320" cy="252" r="30" fill="${bg2}" stroke="${light}" stroke-width="8"/>
  `,

  cannon: ({ light, accent, bg2 }) => `
    <circle cx="262" cy="268" r="46" fill="${light}" fill-opacity=".17" stroke="${light}" stroke-width="10"/>
    <path d="M294 240l160-62 16 36-154 68" fill="${accent}" fill-opacity=".46" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <circle cx="218" cy="318" r="29" fill="${bg2}" stroke="${light}" stroke-width="9"/>
    <circle cx="314" cy="318" r="29" fill="${bg2}" stroke="${light}" stroke-width="9"/>
    <path d="M464 144c34 10 54 30 62 58M480 120c42 14 68 42 76 82" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round" opacity=".82"/>
  `,

  phone: ({ light, accent }) => `
    <path d="M186 174c38-46 94-64 152-48l-26 58c-30-8-60 2-82 28z" fill="${accent}" fill-opacity=".55" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M186 174c-22 28-30 68-20 108l52-16c-5-25 1-49 18-71z" fill="${light}" fill-opacity=".18" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M372 238c16 32 16 64 0 96M408 208c32 50 32 108 0 158M446 180c48 68 48 154 0 222" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
  `,

  poppy: ({ light, accent }) => `
    <g transform="translate(320 224)">
      <path d="M0 0C-48-34-54-94 0-126 54-94 48-34 0 0Z" fill="${accent}" opacity=".8"/>
      <path d="M0 0C-48-34-54-94 0-126 54-94 48-34 0 0Z" fill="${accent}" opacity=".8" transform="rotate(90)"/>
      <path d="M0 0C-48-34-54-94 0-126 54-94 48-34 0 0Z" fill="${accent}" opacity=".8" transform="rotate(180)"/>
      <path d="M0 0C-48-34-54-94 0-126 54-94 48-34 0 0Z" fill="${accent}" opacity=".8" transform="rotate(270)"/>
      <circle r="27" fill="${light}" opacity=".94"/>
      <circle r="11" fill="#2b1b22"/>
    </g>
    <path d="M320 302c-10 58 12 88 42 112" fill="none" stroke="${light}" stroke-width="9" stroke-linecap="round"/>
    <path d="M332 366c42-26 74-26 106 0" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
  `,

  ballot: ({ light, accent }) => `
    <path d="M210 210h220v148H210z" fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M258 210v-46h124v46" fill="${accent}" fill-opacity=".42" stroke="${light}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M280 164h80" stroke="${light}" stroke-width="7" stroke-linecap="round"/>
    <path d="M266 284l38 38 78-88" fill="none" stroke="${accent}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="${accent}"><circle cx="146" cy="142" r="8"/><circle cx="496" cy="142" r="8"/><circle cx="516" cy="208" r="5"/><circle cx="128" cy="210" r="5"/></g>
  `,

  chart: ({ light, accent }) => `
    <path d="M146 116v236h352" fill="none" stroke="${light}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M174 168l82 34 70-54 66 86 74-18" fill="none" stroke="${accent}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M424 236l44 8-8 42" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M190 332l70-68 50 30 80-96 56 28" fill="none" stroke="${light}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".34"/>
  `,

  dove: ({ light, accent }) => `
    <path d="M184 270c76-16 114-72 154-144 20 60 68 84 120 92-36 20-56 48-62 82-64-6-116 0-158 28-16-24-34-44-54-58z" fill="${light}" fill-opacity=".18" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M250 270c44 20 74 52 90 96M340 230l72 8" fill="none" stroke="${light}" stroke-width="7" stroke-linecap="round" opacity=".65"/>
    <path d="M474 150c26-30 54-38 86-24-24 20-32 48-20 82" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
  `,

  chakra: ({ light, accent }) => `
    <circle cx="320" cy="230" r="114" fill="none" stroke="${light}" stroke-width="11"/>
    <circle cx="320" cy="230" r="78" fill="none" stroke="${light}" stroke-width="5" opacity=".5"/>
    <circle cx="320" cy="230" r="17" fill="${accent}"/>
    <g fill="none" stroke="${light}" stroke-width="6" opacity=".86">
      ${radialLines(320, 230, 0, 78, 12, "")}
    </g>
  `,

  mountain: ({ light, accent }) => `
    <circle cx="484" cy="124" r="30" fill="${accent}" opacity=".88"/>
    <path d="M108 350l138-192 52 76 64-112 172 228z" fill="${light}" fill-opacity=".15" stroke="${light}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M246 158l24 58 28 16 32-40M362 122l-16 68 36 28 30-18" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M132 352h382" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
  `,

  dna: ({ light, accent }) => `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M244 104c122 76 122 176 0 252M396 104c-122 76-122 176 0 252" stroke="${light}" stroke-width="10"/>
      <path d="M262 140h116M254 186h132M254 232h132M262 278h116M282 322h76" stroke="${accent}" stroke-width="8"/>
    </g>
  `,

  smartphone: ({ light, accent }) => `
    <rect x="232" y="86" width="176" height="298" rx="30" fill="${light}" fill-opacity=".14" stroke="${light}" stroke-width="11"/>
    <rect x="252" y="124" width="136" height="214" rx="10" fill="${accent}" fill-opacity=".22" stroke="${light}" stroke-width="4"/>
    <path d="M294 106h52M306 356h28" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="320" cy="230" r="34" fill="${accent}" opacity=".86"/>
  `,

  virus: ({ light, accent }) => `
    <circle cx="320" cy="230" r="84" fill="${accent}" fill-opacity=".34" stroke="${light}" stroke-width="11"/>
    <circle cx="320" cy="230" r="46" fill="${accent}" fill-opacity=".62"/>
    <g fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round">
      ${radialLines(320, 230, 86, 124, 12, "")}
    </g>
    <g fill="${light}">
      <circle cx="292" cy="212" r="8"/><circle cx="348" cy="238" r="9"/><circle cx="318" cy="266" r="6"/>
    </g>
  `,
};

// Each entry aligns with the card at the same index in src/cards.json.
const artwork = [
  ["fall-of-the-berlin-wall", "wall", "Cold War", "broken", ["#0c3b4a", "#176a6b", "#f0b44c", "#fff3d6"]],
  ["hubble-space-telescope", "cosmos", "Science & Space", "", ["#101a3d", "#34286b", "#ffb86b", "#edf0ff"]],
  ["wright-brothers-first-flight", "flight", "Innovation", "", ["#23495b", "#6a8f9e", "#f1c16b", "#fff8e8"]],
  ["columbus-voyage", "compass", "Exploration", "", ["#0c3a4a", "#176a77", "#f4b45c", "#fff0cf"]],
  ["fall-of-the-roman-empire", "columns", "Ancient World", "", ["#4a2c2a", "#8e5341", "#e9b45c", "#fff0d0"]],
  ["september-11-attacks", "skyline", "World History", "", ["#1a2538", "#334666", "#c9d6ef", "#f3f7ff"]],
  ["sinking-of-the-titanic", "liner", "Maritime", "", ["#17394e", "#3c6680", "#efb761", "#f5f3e8"]],
  ["black-death", "rings", "Medieval Europe", "", ["#3c1f2e", "#713849", "#e2a85e", "#f8e8da"]],
  ["russian-revolution", "flag", "Revolution", "", ["#5b1d23", "#a03635", "#f0bf5c", "#fff0d0"]],
  ["gagarin-first-spaceflight", "cosmos", "Space Race", "", ["#162343", "#3b3b7a", "#f0a95b", "#edf3ff"]],
  ["fleming-discovers-penicillin", "flask", "Medicine", "", ["#124a4c", "#1f7d71", "#f1c15f", "#f7ffe9"]],
  ["darwin-origin-of-species", "book", "Science", "", ["#3e3326", "#7c5c39", "#e8b55a", "#fff2d4"]],
  ["apollo-11-moon-landing", "moon", "Space Race", "", ["#17213f", "#3a356d", "#f2c46f", "#f2f3ff"]],
  ["attack-on-pearl-harbor", "harbor", "World War II", "", ["#1d3848", "#4c6778", "#e6ac5a", "#f4f1e5"]],
  ["magna-carta-sealed", "scroll", "Law & Rights", "", ["#523d25", "#8b673a", "#f2c66d", "#fff5df"]],
  ["gutenberg-bible", "press", "Knowledge", "", ["#243b4a", "#3d6375", "#e8b15c", "#f7f1df"]],
  ["spanish-armada-defeated", "sails", "Maritime", "", ["#143f4e", "#2a707c", "#efb45e", "#f6f3e4"]],
  ["us-declaration-of-independence", "scroll", "Independence", "", ["#403529", "#816342", "#edbd63", "#fff2d8"]],
  ["french-revolution-bastille", "fortress", "Revolution", "", ["#48202c", "#8c3540", "#f5a54a", "#ffe8c4"]],
  ["battle-of-waterloo", "shield", "Conflict", "", ["#23384a", "#4c6077", "#d8b05e", "#f3f2e9"]],
  ["american-civil-war", "cannon", "Conflict", "", ["#3c3631", "#6d5d50", "#dfa958", "#f7eedf"]],
  ["telephone-patented", "phone", "Innovation", "", ["#173d45", "#2e7472", "#f0bc5f", "#fff3d7"]],
  ["world-war-i-begins", "poppy", "World War I", "", ["#44242c", "#863d46", "#f08b62", "#ffe9d1"]],
  ["women-gain-voting-rights", "ballot", "Rights", "", ["#213c50", "#3a6c86", "#f2c264", "#fff4dc"]],
  ["stock-market-crash", "chart", "Economy", "", ["#263436", "#4d5f56", "#e48258", "#fff0d9"]],
  ["world-war-ii-ends-europe", "dove", "Peace", "", ["#23445b", "#4b7790", "#f2c773", "#f9f8ef"]],
  ["india-gains-independence", "chakra", "Independence", "", ["#1f3b4a", "#327b7c", "#f1a84e", "#fff3d8"]],
  ["universal-declaration-human-rights", "scroll", "Human Rights", "", ["#2b3d4d", "#537086", "#efbd67", "#f8f2e5"]],
  ["mount-everest-ascent", "mountain", "Exploration", "", ["#243e55", "#4f7891", "#e9c36d", "#f7fbff"]],
  ["berlin-wall-constructed", "wall", "Cold War", "solid", ["#1d3445", "#456275", "#dfb25e", "#f4f2e8"]],
  ["human-genome-project", "dna", "Science", "", ["#1f3f48", "#3a7d75", "#f2b05a", "#f7f7e9"]],
  ["iphone-launch", "smartphone", "Technology", "", ["#172e45", "#2c567a", "#f2be60", "#f5f8ff"]],
  ["covid-19-pandemic", "virus", "Health", "", ["#3e253a", "#774463", "#eea45c", "#fff1de"]],
  ["theodosius-succession","columns","Empire","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["alaric-enters-rome","fortress","Late Antiquity","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["carthage-captured","harbor","North Africa","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["council-of-chalcedon","scroll","Religion","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["hagia-sophia","columns","Architecture","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["tang-dynasty","scroll","East Asia","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["charlemagne-coronation","columns","Empire","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["diamond-sutra","book","Printing","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["hastings","shield","Medieval Europe","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["jerusalem-captured","fortress","Eastern Mediterranean","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["saladin-jerusalem","fortress","Eastern Mediterranean","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["constantinople-crusade","shield","Eastern Mediterranean","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["yuan-dynasty","scroll","East Asia","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["ming-proclamation","flag","East Asia","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["zheng-he-voyage","sails","Exploration","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["ottoman-constantinople","fortress","Eastern Mediterranean","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["da-gama-calicut","compass","Indian Ocean","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["victoria-returns","sails","Navigation","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["first-panipat","cannon","South Asia","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["sekigahara","shield","East Asia","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["galileo-jupiter","cosmos","Astronomy","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["shah-jahan-accession","columns","South Asia","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["peace-of-westphalia","dove","Diplomacy","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["newton-principia","book","Physics","",["#13434b","#327771","#e4ba69","#fff6de"]],
  ["paris-balloon","rings","Flight","",["#294459","#476b81","#f0b966","#fff2d8"]],
  ["haitian-independence","flag","Caribbean","",["#433146","#71445c","#e7b466","#fff2df"]],
  ["suez-canal","liner","Engineering","",["#13434b","#327771","#e4ba69","#fff6de"]],
];

if (cards.length !== artwork.length) {
  throw new Error(`Expected ${artwork.length} cards, found ${cards.length}.`);
}

fs.mkdirSync(outputDir, { recursive: true });

cards.forEach((card, index) => {
  const [slug, motifName, category, variant, colors] = artwork[index];
  const [bg1, bg2, accent, light] = colors;
  const drawMotif = motifs[motifName];

  if (!drawMotif) {
    throw new Error(`Unknown motif "${motifName}" for ${card.title}.`);
  }

  const title = card.title.trim();
  const motif = drawMotif({ bg1, bg2, accent, light, variant });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(title)}</title>
  <desc id="desc">Abstract historical illustration for ${escapeXml(title)}.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg1}"/>
      <stop offset="1" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="58%">
      <stop offset="0" stop-color="${accent}" stop-opacity=".32"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bg)"/>
  <rect width="640" height="480" fill="url(#glow)"/>
  <g stroke="${light}" stroke-opacity=".11" stroke-width="1">
    <path d="M0 120H640M0 240H640M0 360H640M160 0V480M320 0V480M480 0V480"/>
  </g>
  ${motif}
  <rect x="20" y="20" width="600" height="440" rx="26" fill="none" stroke="${light}" stroke-opacity=".34" stroke-width="2"/>
  <text x="42" y="54" font-family="Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="${light}" opacity=".82">${escapeXml(category.toUpperCase())}</text>
  <circle cx="580" cy="50" r="7" fill="${accent}"/>
</svg>
`;

  const filename = `${slug}.svg`;
  fs.writeFileSync(path.join(outputDir, filename), svg, "utf8");
  card.image = `./images/events/${filename}`;
});

fs.writeFileSync(cardsPath, `${JSON.stringify(cards, null, 2)}\n`, "utf8");
console.log(`Generated ${cards.length} event illustrations in public/images/events.`);
