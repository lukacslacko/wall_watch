<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wall watch 8 · Drum shaft and retaining wire</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#183143;background:#f6f5ef;font:15px/1.3 system-ui,Arial,sans-serif;height:100dvh;display:flex;flex-direction:column}
header,footer,.row,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header,footer{padding:16px 3vw;justify-content:space-between;background:#fcfcf8;z-index:1}header{border-bottom:1px solid #d9ddd8}h1{font:600 21px/1.25 system-ui;margin:0;letter-spacing:-.6px}h1 span{color:#087871;margin-left:12px;white-space:nowrap;font-size:17px;font-variant-numeric:tabular-nums}
button,select{color:#244353;border:1px solid #bfcacb;background:#fff;border-radius:7px;padding:8px 9px;font:600 14px/1.35 system-ui;cursor:pointer}
button:hover,select:hover{border-color:#21665e}nav{gap:4px}nav button{border:1px solid transparent;background:none}button.on,#play{background:#164e52;color:white;border-color:#164e52}#play{min-width:88px}
main{flex:1;position:relative;min-height:0;overflow:hidden;background:radial-gradient(ellipse at 40% 28%,#fbfaf5,#e4e6df)}canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}
aside{position:absolute;top:14px;left:3vw;pointer-events:none;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#phase{background:#f8fcf9ed;color:#183b40;padding:6px 10px;border-radius:5px;font-weight:650;border:1px solid #d3dad7}#readout{background:#f9faf6dd;padding:6px 10px;font-variant-numeric:tabular-nums;border-radius:4px;font-size:14px}
#hint{position:absolute;bottom:10px;right:3vw;font-size:13px;color:#385567;background:#f9faf6da;padding:5px 8px;border-radius:4px;pointer-events:none}
footer{border-top:1px solid #d9ddd8}input{accent-color:#126d66}#progress{min-width:100px;flex:1}label,.row{font-size:14px;white-space:nowrap}label{display:inline-flex;align-items:center;gap:4px}#progress{width:22vw}#metric{font-size:13px;color:#486673}
@media(max-width:850px){header,footer{padding:8px 10px;gap:6px}header{justify-content:center}h1{font-size:17px}nav{justify-content:center}button,select{padding:6px 8px;font-size:12px}#play{min-width:58px}#metric{display:none}#hint{font-size:11px}#readout{font-size:12px}aside{font-size:12px;top:6px;gap:3px}#progress{width:25vw;min-width:85px}.row{gap:6px}}
[hidden]{display:none!important}button:disabled,select:disabled,input:disabled{opacity:.45;cursor:default}header{padding:12px 2.2vw;gap:8px}
nav{gap:2px}
nav button{padding:8px 9px}
#wireNav{color:#a0391e;display:flex;align-items:center;gap:6px}
#wireNav.on{color:white}
#wireNav:before{content:"";width:8px;height:8px;border-radius:50%;background:#ff5836;display:block}
header button:hover{background-color:#e5eeec}
#hint{font-size:12px}
button:focus-visible{outline:3px solid #0e8acb;outline-offset:1px}
#markings{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:hidden}
#markings svg{position:absolute;left:0;top:0;width:100%;height:100%}
#tags{position:absolute;inset:0}
#target{position:absolute;pointer-events:auto;border:1px solid #a4babc;display:flex;box-shadow:0 3px 10px #052d4121;padding:10px 12px;background:#fffefa;border-radius:9px;color:#194054;text-align:left;align-items:center;gap:11px}
#target small{color:#547084;font-size:12px;display:block;font-weight:450}
#target:hover{background:#f1fffd;border-color:#126d66}
#target b{font-weight:800;font-size:20px;color:#13796e}
#target span:before{content:"";display:inline-block;width:9px;height:9px;background:#f25031;border-radius:100%;margin-right:7px}
#markRet{position:absolute;bottom:12px;left:2.5vw;background:#fafbf7ec;pointer-events:auto;padding:5px 8px;border-radius:6px;color:#294451;font-size:13px}
#toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:9px 2.4vw;gap:9px;background:#f3f6f3;border-bottom:1px solid #cddbd4}
#toolbar>div{display:flex;align-items:center;gap:3px}
#toolbar button{background:transparent;border:1px solid transparent;font-size:13px;padding:6px 10px;color:#405c62;white-space:nowrap}
#toolbar button.on{background:#ffffff;color:#10534f;border-color:#bbd2d0;box-shadow:0 1px 3px #0f464410}
#toolbar button:hover{border-color:#649490}
#steps b{display:inline-grid;place-items:center;width:19px;height:19px;border-radius:50%;color:#486367;background:#dfe8e3;font-size:11.5px;margin-right:6px;font-weight:600}
#steps button.on b{background:#136861;color:white}
.focus main{background:radial-gradient(ellipse at 50% 52%,#fdfbf4,#e8eeec)}
.focus aside{display:none}
#description{background:#fcfcf8;border-top:1px solid #d9ddd8;color:#244351;padding:11px 3vw;display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;font-size:15px;line-height:1.45;text-align:left}
#description b{white-space:nowrap;color:#104b49;font-size:14px}
.focus #hint{right:12px;bottom:8px;font-size:11px}
.tag{--line:#164e65;position:absolute;border:1px solid #dde4e3;border-left:4px solid var(--line);box-shadow:0 2px 6px #071d2e12;border-radius:6px;background:#fffffcf7;white-space:nowrap;color:#15354b;padding:8px 11px;font-size:14px;line-height:1.32;font-weight:620}
.tag small{display:block;color:#486171;font-size:12px;font-weight:450;line-height:1.4}
.tag[data-r]{border-left:1px solid #dde4e3;border-right:4px solid var(--line)}
#helpLabels{font-size:14px}
#metric{white-space:nowrap}
@media(max-width:1120px){header{display:grid;grid-template-columns:auto auto;justify-content:space-between;padding:8px 2.2vw;gap:4px}nav{grid-area:2/1/3/3;justify-content:center}nav button{padding:6px 10px}#reset{justify-self:end}footer{padding:10px 2vw}#metric{display:none}#toolbar{justify-content:center;gap:5px;padding:6px}#toolbar button{padding:5px 7px}}
@media(max-width:820px){.tag{font-size:12px;padding:5px 7px}.tag small{font-size:11px}#description{font-size:13px;min-height:48px}#target{padding:6px 9px;gap:6px}#target small{font-size:11px}#steps button,#camera button,nav button{font-size:12px;padding:5px 7px}#toolbar>div{gap:1px}#steps b{margin-right:3px}#hint{display:none}}
@media(max-width:650px){.tag{font-size:11.5px;padding:5px 6px}.tag small{font-size:10.5px}#description{align-items:flex-start;display:block;line-height:1.3;padding:7px 12px;font-size:13px;min-height:66px}#description b{display:block;font-size:13px;margin-bottom:3px}#markRet{left:8px;bottom:6px;font-size:11px}#toolbar{gap:3px}#steps button,#camera button{font-size:11px;padding:5px 6px}#steps b{display:none}#hint{display:none}#target small{display:none}#views{gap:2px}#views button{font-size:11.5px;padding:4px 6px}#helpLabels{font-size:12px}#reset{padding:4px 8px}#speed{padding:5px 6px}#play{min-width:54px}#frames,#barrel,#peel{margin:0}#readout{font-size:11px;padding:4px 6px}aside{gap:4px;top:6px;left:6px}#phase{padding:4px 6px}#target{font-size:12px}footer{padding:8px}}
@media(max-height:530px){header{display:flex;flex-wrap:nowrap;padding:4px 10px}h1,#hint,#metric{display:none}nav button{font-size:11.5px;padding:4px 5px}#toolbar{padding:3px;gap:3px}#toolbar button,#steps button,#camera button{font-size:11px;padding:3px 6px}#steps b{display:none}#reset{white-space:nowrap;font-size:11px;padding:4px 6px}#description{font-size:12px;padding:5px 8px;min-height:33px}#description b{font-size:12px}footer{padding:4px 10px}#play,#speed{font-size:12px;padding:4px 7px}.tag{font-size:11px;padding:5px 7px}.tag small{display:none}}
#target{width:max-content;white-space:nowrap}
#markings #measure{background:#fcfdfbf2;position:absolute;padding:4px 10px;border:1px solid #c8d4db;border-radius:6px;font-weight:600;font-size:13px;color:#1b3b4e;white-space:nowrap;transform:translate(-50%,0)}
#metric{font-variant-numeric:tabular-nums;}
@media(max-width:750px){#camera button,#steps button{font-size:11.5px;padding:5px 6px}#description{font-size:13px}#markings #measure{font-size:11px;padding:3px 6px}}
@media(max-width:374px){#camera button,#steps button{font-size:10.5px;padding:4px}#target{padding:5px}#toolbar{padding:3px}}
#watch{display:flex;align-items:center;gap:10px}#watch h1{margin-right:6px}
#watch h1,#reset{white-space:nowrap}
#watch a{padding:8px 16px;border-radius:20px;background:#132b49;color:#efe6d2;font:600 14px/1.35 system-ui;text-decoration:none;white-space:nowrap}
#watch a:hover{background:#28507f}
#watch a:focus-visible{outline:3px solid #0e8acb;outline-offset:1px}
@media(min-width:1121px) and (max-width:1420px){header{display:grid;grid-template-columns:auto auto;padding:8px 2.2vw;gap:4px}nav{grid-area:2/1/3/3;justify-content:center}#reset{justify-self:end}}
@media(max-width:850px){#watch{gap:7px}#watch h1{margin-right:2px}#watch a{padding:6px 11px;font-size:12px}#watch a span{display:none}}
@media(max-width:410px){#watch h1 span{display:none}}
@media(max-width:350px){#watch{gap:4px}#watch h1{font-size:14px}#watch a{padding:5px 7px;font-size:11px}#reset{padding:5px 6px;font-size:11px}}
@media(max-height:530px){#watch a{padding:4px 10px;font-size:11.5px}#watch a span{display:none}}
</style></head><body>
<header><div id="watch"><h1>Wall watch 8 <span>560 ∶ 1</span></h1><a href="https://lukacslacko.github.io/wall_watch/watch10/"><span>Open </span>Watch 10</a><a href="https://lukacslacko.github.io/wall_watch/watch9/"><span>Open </span>Watch 9</a></div><nav id="views"><button>Movement</button><button>Gear train</button><button>Escapement</button><button>Rewind</button><button>Full swing</button><button>Fit cage</button><button>Foot section</button><button id="wireNav">Retaining wire</button></nav><button id="reset">Reset view</button></header>
<div id="toolbar" hidden>
<div id="steps" role="group" aria-label="Assembly steps"><button><b>1</b>Holes</button><button><b>2</b>Shaft in</button><button><b>3</b>Wire in</button><button><b>4</b>Test stop</button></div>
<div id="camera" role="group" aria-label="Viewing angle"><button>Side cutaway</button><button>Full shaft</button><button>Front view</button><button>Shaft tip</button></div>
</div>
<main><div id="markings">
<svg id="leaders" aria-hidden="true"></svg>
<div id="measure" hidden></div>
<div id="tags">
<div id="boreTag" class="tag" style="--line:#007bbd">Ø3.30 mm through-hole<small>Drum shaft enters here</small></div>
<div id="rodTag" class="tag" style="--line:#505a70">Ø3 mm shaft<small>40 mm long, solid</small></div>
<div id="pinTag" class="tag" data-r style="--line:#d83b18">Ø1 mm retaining wire<small>Inserted from above</small></div>
<div id="slotTag" class="tag" data-r style="--line:#b77406">Ø1.60 mm cross-hole<small>Through the printed cage</small></div>
</div>
<button id="target" title="Open the drum shaft cutaway"><span>Retaining wire<small>Inspect the through-hole</small></span><b>›</b></button>
<label id="markRet"><input type="checkbox" checked id="showRet">Highlight retainer</label>
</div><aside><span id="phase"></span><span id="readout"></span></aside><span id="hint">Drag to turn · Scroll to zoom · Shift-drag to pan</span></main>
<div id="description" hidden><b id="stage"></b><span id="explanation"></span></div>
<footer><div class="row"><button id="play">Pause</button><select aria-label="Speed" id="speed"><option value=".05">0.05×</option><option value=".2">0.2×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="4">4×</option><option value="20">20×</option></select></div>
<input aria-label="Cycle phase" id="progress" type="range" min="0" max="1440" step="1" value="0">
<div class="row"><label><input type="checkbox" id="frames" checked>Front frames</label><label><input type="checkbox" id="barrel" checked>Drum</label><label><input type="checkbox" id="peel">Separate layers</label></div><label id="helpLabels" hidden><input type="checkbox" checked id="labels">Labels</label><span id="metric">Kinematic model · 1 s cycle</span></footer>
<script>/* THREE-LICENSE */
BUNDLE
</script></body></html>
