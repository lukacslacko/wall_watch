<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wall watch 8 · Movement study</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#183143;background:#f6f5ef;font:15px/1.3 system-ui,Arial,sans-serif;height:100dvh;display:flex;flex-direction:column}
header,footer,.row,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header,footer{padding:16px 3vw;justify-content:space-between;background:#fcfcf8;z-index:1}header{border-bottom:1px solid #d9ddd8}h1{font:600 21px/1.25 system-ui;margin:0;letter-spacing:-.6px}h1 span{color:#087871;margin-left:12px;white-space:nowrap;font-size:17px;font-variant-numeric:tabular-nums}
button,select{color:#244353;border:1px solid #bfcacb;background:#fff;border-radius:7px;padding:8px 13px;font:600 14px/1.35 system-ui;cursor:pointer}
button:hover,select:hover{border-color:#21665e}nav{gap:4px}nav button{border:1px solid transparent;background:none}button.on,#play{background:#164e52;color:white;border-color:#164e52}#play{min-width:88px}
main{flex:1;position:relative;min-height:0;overflow:hidden;background:radial-gradient(ellipse at 40% 28%,#fbfaf5,#e4e6df)}canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}canvas:active{cursor:grabbing}
aside{position:absolute;top:14px;left:3vw;pointer-events:none;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#phase{background:#f8fcf9ed;color:#183b40;padding:6px 10px;border-radius:5px;font-weight:650;border:1px solid #d3dad7}#readout{background:#f9faf6dd;padding:6px 10px;font-variant-numeric:tabular-nums;border-radius:4px;font-size:14px}
#hint{position:absolute;bottom:10px;right:3vw;font-size:13px;color:#385567;background:#f9faf6da;padding:5px 8px;border-radius:4px;pointer-events:none}
footer{border-top:1px solid #d9ddd8}input{accent-color:#126d66}#progress{min-width:100px;flex:1}label,.row{font-size:14px;white-space:nowrap}label{display:inline-flex;align-items:center;gap:4px}#progress{width:22vw}#metric{font-size:13px;color:#486673}
@media(max-width:850px){header,footer{padding:8px 10px;gap:6px}header{justify-content:center}h1{font-size:17px}nav{justify-content:center}button,select{padding:6px 8px;font-size:12px}#play{min-width:58px}#metric{display:none}#hint{font-size:11px}#readout{font-size:12px}aside{font-size:12px;top:6px;gap:3px}#progress{width:25vw;min-width:85px}.row{gap:6px}}
</style></head><body>
<header><h1>Wall watch 8 <span>560 ∶ 1</span></h1><nav id="views"><button>Movement</button><button>Gear train</button><button>Escapement</button><button>Rewind</button><button>Full swing</button></nav><button id="reset">Reset view</button></header>
<main><aside><span id="phase"></span><span id="readout"></span></aside><span id="hint">Drag to turn · Scroll to zoom · Shift-drag to pan</span></main>
<footer><div class="row"><button id="play">Pause</button><select aria-label="Speed" id="speed"><option value=".05">0.05×</option><option value=".2">0.2×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="4">4×</option><option value="20">20×</option></select></div>
<input aria-label="Cycle phase" id="progress" type="range" min="0" max="1440" step="1" value="0">
<div class="row"><label><input type="checkbox" id="frames" checked>Front frames</label><label><input type="checkbox" id="barrel" checked>Drum</label><label><input type="checkbox" id="peel">Separate layers</label></div><span id="metric">Kinematic model · 1 s cycle</span></footer>
<script>/* THREE-LICENSE */
BUNDLE
</script></body></html>
