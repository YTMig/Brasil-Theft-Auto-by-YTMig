let ctx,osc,eg,horn;
function tone(type,f,vol){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.value=vol;o.connect(g).connect(ctx.destination);o.start();return[o,g]}
export function init(){if(ctx)return ctx.resume();ctx=new AudioContext();[osc,eg]=tone('sawtooth',50,0);horn=[tone('square',410,0),tone('square',515,0)]}
export function engine(rpm,on){if(!ctx)return;osc.frequency.setTargetAtTime(rpm/45,ctx.currentTime,.05);eg.gain.setTargetAtTime(on?.035:0,ctx.currentTime,.05)}
export function honk(on){horn?.forEach(h=>h[1].gain.value=on?.07:0)}
export function tick(hi){if(!ctx)return;const[o]=tone('square',hi?1500:1100,.04);o.stop(ctx.currentTime+.025)}
