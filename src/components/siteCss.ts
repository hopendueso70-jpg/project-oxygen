export const siteCss = `
.sx{background:var(--s-bg);color:var(--s-fg);font-family:var(--s-body);line-height:1.55;position:relative;isolation:isolate;overflow:hidden;font-size:16px}
.sx:not(.sx-public){border-radius:24px;border:1px solid var(--s-line);box-shadow:0 30px 80px -30px rgba(0,0,0,.45)}
.sx *{box-sizing:border-box}.sx a{color:inherit}
.sx h1,.sx h2,.sx h3,.sx h4{font-family:var(--s-head);font-weight:var(--s-hw);letter-spacing:var(--s-ls);margin:0;line-height:1.1;text-wrap:balance}
.sx p{margin:0}.sx button,.sx input,.sx select,.sx textarea{font:inherit;color:inherit}
.sx-note{background:#fde68a;color:#451a03;font-size:12px;text-align:center;padding:6px 12px}
.sx-bar{display:flex;align-items:center;gap:12px;padding:10px 16px;background:var(--s-p);color:var(--s-onp)}
.sx-brand{font-family:var(--s-head);font-weight:var(--s-hw);font-size:18px;min-height:44px;background:none;border:0;padding:0;text-align:left;cursor:pointer;flex:1;min-width:0;display:flex;align-items:center;gap:10px;color:inherit}.sx-brand .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.sx-cartbtn{background:rgba(255,255,255,.18);border:0;border-radius:999px;min-height:40px;padding:0 14px;color:inherit;cursor:pointer;font-weight:600}
.sx-nav{display:flex;gap:2px;overflow-x:auto;padding:0 8px;border-bottom:1px solid var(--s-line);background:var(--s-bg);position:sticky;top:0;z-index:5;scrollbar-width:none}
.sx-nav::-webkit-scrollbar{display:none}
.sx-nav button{min-height:46px;padding:0 14px;background:none;border:0;border-bottom:2px solid transparent;color:var(--s-mut);cursor:pointer;white-space:nowrap;font-size:14px}
.sx-nav button[aria-current=page]{color:var(--s-fg);border-bottom-color:var(--s-p);font-weight:600}
.sx-wrap{padding:var(--s-pad) 18px;max-width:1080px;margin:0 auto}
.sx-sec{margin-top:var(--s-sec)}.sx-sec>h2{font-size:26px;margin-bottom:6px}.sx-sub{color:var(--s-mut);margin-bottom:18px}
.sx-rise{animation:sxrise .45s cubic-bezier(.2,.7,.2,1) both}@keyframes sxrise{from{opacity:0;transform:translateY(10px)}}
.sx-hero{display:grid;gap:28px;align-items:center;grid-template-columns:1fr}
@media(min-width:760px){.sx-hero.split{grid-template-columns:1.05fr 1fr}.sx-wrap{padding:40px 28px}}
.sx-hero h1{font-size:clamp(32px,6vw,56px)}.sx-hero p.lead{color:var(--s-mut);font-size:18px;margin-top:14px;max-width:34em}
.sx-pic{position:relative;overflow:hidden;border-radius:var(--s-r);background:var(--s-card);aspect-ratio:4/3}
.sx-pic img{width:100%;height:100%;object-fit:cover;display:block}
.sx-hero.full{display:block;position:relative;margin:-28px -18px 0;min-height:440px;color:#fff}
.sx-hero.full .sx-pic{position:absolute;inset:0;border-radius:0;aspect-ratio:auto}
.sx-hero.full:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.72))}
.sx-hero.full .txt{position:relative;z-index:1;padding:150px 18px 36px;max-width:1080px;margin:0 auto}
.sx-hero.full p.lead{color:rgba(255,255,255,.86)}
@media(min-width:760px){.sx-hero.full{margin:-40px -28px 0}.sx-hero.full .txt{padding:190px 28px 48px}}
.sx-hero.centered{text-align:center;justify-items:center}.sx-hero.centered .lead{margin-inline:auto}
.sx-hero.centered .sx-pic{width:100%;aspect-ratio:16/8}
.sx-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:calc(var(--s-r) * .7 + 4px);background:var(--s-p);color:var(--s-onp);border:0;font-weight:600;cursor:pointer;text-decoration:none;transition:transform .15s,filter .15s}
.sx-btn:hover{filter:brightness(1.08)}.sx-btn:active{transform:scale(.98)}
.sx-btn.ghost{background:transparent;color:inherit;border:1px solid var(--s-line)}.sx-hero.full .sx-btn.ghost{border-color:rgba(255,255,255,.5)}
.sx-btn.sm{min-height:40px;padding:0 14px;font-size:14px}
.sx-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.sx-grid{display:grid;gap:var(--s-gap);grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.sx-card{background:var(--s-card);border:1px solid var(--s-line);border-radius:var(--s-r);overflow:hidden;display:flex;flex-direction:column;min-width:0;transition:transform .2s,box-shadow .2s}
.sx-card:hover{transform:translateY(-3px);box-shadow:0 18px 40px -22px rgba(0,0,0,.5)}
.sx-card .body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.sx-card .sx-pic{border-radius:0;aspect-ratio:16/11}
.sx-card h3{font-size:18px}.sx-card .d{color:var(--s-mut);font-size:14px;overflow-wrap:anywhere}
.sx-tag{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--s-p);font-weight:700}
.sx-dark .sx-tag{color:color-mix(in srgb,var(--s-p) 60%,#fff)}
.sx-price{font-family:var(--s-head);font-weight:var(--s-hw);font-size:17px}
.sx-badge{position:absolute;top:10px;left:10px;background:rgba(0,0,0,.62);color:#fff;font-size:11px;padding:3px 9px;border-radius:999px;backdrop-filter:blur(6px)}
.sx-tile{text-align:left;background:var(--s-card);border:1px solid var(--s-line);border-radius:var(--s-r);padding:18px;cursor:pointer;display:flex;flex-direction:column;gap:6px;min-height:96px}
.sx-tile b{font-family:var(--s-head)}.sx-tile span{color:var(--s-mut);font-size:14px}
.sx-tile:hover{border-color:var(--s-p)}
.sx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin-top:34px;padding:18px;border-radius:var(--s-r);background:var(--s-card);border:1px solid var(--s-line)}
.sx-stats b{display:block;font-family:var(--s-head);font-size:30px;font-weight:var(--s-hw)}.sx-stats span{color:var(--s-mut);font-size:13px}
.sx-tools{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.sx-in{min-height:48px;width:100%;border:1px solid var(--s-line);background:var(--s-bg);border-radius:calc(var(--s-r) * .6 + 4px);padding:10px 14px;font-size:16px}
.sx-tools .sx-in{flex:1 1 200px;width:auto}.sx-in:focus{outline:2px solid var(--s-p);outline-offset:1px}
.sx-chip{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--s-line);background:transparent;cursor:pointer;color:var(--s-mut);font-size:14px}
.sx-chip[aria-pressed=true]{background:var(--s-p);color:var(--s-onp);border-color:var(--s-p)}
.sx-form{display:grid;gap:12px;max-width:560px}.sx-form label{display:grid;gap:6px;font-size:14px;color:var(--s-mut)}
.sx-form textarea{min-height:110px;resize:vertical}.sx-hp{position:absolute;left:-9999px;opacity:0;height:0}
.sx-direct{border-top:1px solid var(--s-line);padding-top:12px;font-size:14px;color:var(--s-mut)}.sx-direct .sx-row{margin-top:6px}
.sx-pay{border:1px solid var(--s-line);border-radius:var(--s-r);padding:16px;background:var(--s-card);max-width:560px}.sx-pay h3{font-size:20px;margin-bottom:4px}
.sx-msg{padding:12px 14px;border-radius:var(--s-r);background:color-mix(in srgb,var(--s-p) 14%,var(--s-bg));font-size:14px}
.sx-modal{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.66);display:flex;align-items:flex-end;justify-content:center;padding:0}
@media(min-width:760px){.sx-modal{align-items:center;padding:24px}}
.sx-sheet{background:var(--s-bg);color:var(--s-fg);width:100%;max-width:640px;max-height:92dvh;overflow:auto;border-radius:24px 24px 0 0;padding:0 0 20px;font-family:var(--s-body);animation:sxrise .3s both}
@media(min-width:760px){.sx-sheet{border-radius:var(--s-r)}}
.sx-sheet .in{padding:18px;display:grid;gap:10px}.sx-sheet .sx-pic{border-radius:0;aspect-ratio:16/10}
.sx-x{position:sticky;top:8px;float:right;margin:8px 8px 0 0;z-index:2;min-height:44px;min-width:44px;border-radius:999px;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:20px;cursor:pointer}
.sx-table{width:100%;border-collapse:collapse;font-size:14px}.sx-table th,.sx-table td{padding:10px 12px;border-bottom:1px solid var(--s-line);text-align:left;vertical-align:top}
.sx-scroll{overflow-x:auto}
.sx-faq details{border-bottom:1px solid var(--s-line);padding:14px 0}.sx-faq summary{cursor:pointer;font-weight:600;min-height:28px}.sx-faq p{margin-top:8px;color:var(--s-mut)}
.sx-gal{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
.sx-gal button{border:0;padding:0;background:none;cursor:zoom-in;text-align:left;color:inherit}.sx-gal .sx-pic{aspect-ratio:1/1}
.sx-cap{font-size:13px;color:var(--s-mut);margin-top:6px}
.sx-quote{padding:20px}.sx-quote p{font-family:var(--s-head);font-size:19px}.sx-quote span{color:var(--s-mut);font-size:14px;display:block;margin-top:10px}
.sx-foot{margin-top:56px;padding:36px 18px 24px;border-top:1px solid var(--s-line);color:var(--s-mut);font-size:14px;display:grid;gap:22px}.sx-fgrid{display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.sx-foot .fc{display:flex;flex-direction:column;gap:9px;align-items:flex-start;min-width:0}.sx-foot .fc p{margin:0;line-height:1.5;overflow-wrap:anywhere}.sx-foot .fh{color:var(--s-fg);font-size:15px}.sx-foot .fc button:not(.sx-chip),.sx-foot .fc a{all:unset;cursor:pointer;color:var(--s-mut);text-decoration:none;overflow-wrap:anywhere}.sx-foot .fc button:not(.sx-chip):hover,.sx-foot .fc a:hover{color:var(--s-fg);text-decoration:underline}.sx-foot .fc .more{color:var(--s-fg);font-weight:600}.sx-foot .fc button:focus-visible,.sx-foot .fc a:focus-visible,.sx-flegal button:focus-visible{outline:2px solid var(--s-p);outline-offset:3px}.sx-flegal{display:flex;gap:16px;flex-wrap:wrap;border-top:1px solid var(--s-line);padding-top:16px}.sx-flegal .cr{margin-left:auto}.sx-flegal button{all:unset;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.sx-compare{position:sticky;bottom:12px;margin-top:16px;display:flex;justify-content:center}
.sx-compare .sx-btn{box-shadow:0 12px 30px -8px rgba(0,0,0,.5)}
.sx-aurora{background:radial-gradient(900px 420px at 85% -80px,color-mix(in srgb,var(--s-p) 22%,transparent),transparent),var(--s-bg)}
.sx-midnight{background:radial-gradient(800px 380px at 15% -100px,color-mix(in srgb,var(--s-p) 35%,transparent),transparent),var(--s-bg)}
.sx-bar.light{background:var(--s-bg);color:var(--s-fg);border-bottom:1px solid var(--s-line)}.sx-bar.light .sx-cartbtn{background:var(--s-card);border:1px solid var(--s-line)}
.sx-bar.centered{justify-content:center;position:relative;padding:14px 92px;background:var(--s-bg);color:var(--s-fg)}.sx-bar.centered .sx-brand{flex:0 1 auto;justify-content:center;text-align:center;font-size:22px}
.sx-bar.centered .sx-cartbtn{position:absolute;right:12px;background:var(--s-card);border:1px solid var(--s-line)}
.sx-nav.center{justify-content:safe center}
.sx-hero.reverse{grid-template-columns:1fr}
@media(min-width:760px){.sx-hero.reverse{grid-template-columns:1fr 1.05fr}.sx-hero.reverse .sx-pic{order:-1}}
.sx-hero.minimal{display:block;padding:clamp(24px,7vw,72px) 0 8px;border-bottom:1px solid var(--s-line);padding-bottom:clamp(28px,6vw,56px)}
.sx-hero.minimal h1{font-size:clamp(38px,8vw,78px);max-width:14em}.sx-hero.minimal .lead{max-width:36em}
.sx-grid.list{grid-template-columns:1fr}
@media(min-width:600px){.sx-grid.list .sx-card{flex-direction:row}.sx-grid.list .sx-card>button{width:34%;flex:none}.sx-grid.list .sx-card>button .sx-pic{height:100%;aspect-ratio:auto;min-height:150px}}
@media(min-width:760px){.sx-grid.feature{grid-template-columns:repeat(4,1fr)}.sx-grid.feature>.sx-card{grid-column:span 2}.sx-grid.feature>.sx-card:first-child{grid-column:span 4;flex-direction:row}.sx-grid.feature>.sx-card:first-child>button{width:52%;flex:none}.sx-grid.feature>.sx-card:first-child .sx-pic{height:100%;aspect-ratio:auto;min-height:260px}.sx-grid.feature>.sx-card:first-child h3{font-size:26px}}
.sx-grid.compact{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.sx-grid.compact .sx-card>button{display:none}
.sx-gal.mosaic{display:block;columns:2;column-gap:10px}.sx-gal.mosaic button{display:block;width:100%;margin-bottom:10px;break-inside:avoid}
.sx-gal.mosaic button:nth-child(3n+1) .sx-pic{aspect-ratio:3/4}.sx-gal.mosaic button:nth-child(3n+2) .sx-pic{aspect-ratio:1/1}.sx-gal.mosaic button:nth-child(3n) .sx-pic{aspect-ratio:4/3}
@media(min-width:760px){.sx-gal.mosaic{columns:3}}
.sx-gal.strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding-bottom:8px}.sx-gal.strip button{flex:0 0 72%;scroll-snap-align:start}.sx-gal.strip .sx-pic{aspect-ratio:4/3}
@media(min-width:760px){.sx-gal.strip button{flex-basis:340px}}
.sx-quotes.spotlight{grid-template-columns:1fr;max-width:720px;margin-inline:auto;text-align:center;gap:0}
.sx-quotes.spotlight .sx-card{background:none;border:0;border-bottom:1px solid var(--s-line);border-radius:0;padding:26px 8px}.sx-quotes.spotlight .sx-card:hover{transform:none;box-shadow:none}
.sx-quotes.spotlight .sx-quote p{font-size:clamp(20px,3.4vw,28px)}
.sx-faqs.columns{display:grid;gap:0 36px}@media(min-width:760px){.sx-faqs.columns{grid-template-columns:1fr 1fr}}
.sx-soc{display:flex;gap:8px;flex-wrap:wrap}.sx-foot .sx-soc a{text-decoration:underline;text-underline-offset:3px}.sx-soc .sx-chip{display:inline-flex;align-items:center;text-decoration:none;color:var(--s-fg)}
.sx-float{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:40;min-width:56px;height:56px;padding:0 18px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:var(--s-p);color:var(--s-onp)!important;font-weight:700;text-decoration:none;box-shadow:0 14px 34px -8px rgba(0,0,0,.55)}
.sx:not(.sx-public) .sx-float{position:sticky;margin:0 16px 16px auto;display:flex;width:fit-content;bottom:16px}

.sx-hero.full:after{background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,var(--s-dim,.72)))}
.sx-hero.spotlight{position:relative;gap:34px}
.sx-hero.spotlight h1{font-size:clamp(38px,6.2vw,68px);line-height:1}
.sx-hero.spotlight .sx-pic{transform:rotate(2.2deg);box-shadow:0 40px 70px -30px rgba(0,0,0,.55),14px 14px 0 -2px color-mix(in srgb,var(--s-p) 70%,transparent)}
.sx-hero.spotlight:before{content:"";position:absolute;z-index:-1;right:-10%;top:-30%;width:70%;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--s-p) 35%,transparent),transparent)}
@media(min-width:760px){.sx-hero.spotlight{grid-template-columns:1.1fr .9fr;min-height:380px}}
.sx-bar.floating{position:sticky;top:10px;z-index:7;margin:10px 12px 0;border-radius:999px;padding:6px 8px 6px 18px;backdrop-filter:blur(14px);background:color-mix(in srgb,var(--s-p) 88%,transparent);box-shadow:0 16px 40px -18px rgba(0,0,0,.55)}
.sx-grid.bento{grid-template-columns:repeat(2,1fr);grid-auto-flow:dense}
.sx-grid.bento>.sx-card:nth-child(5n+1){grid-column:span 2}
.sx-grid.bento>.sx-card>button,.sx-grid.bento>.sx-card>button>div{height:100%}
@media(min-width:760px){.sx-grid.bento{grid-template-columns:repeat(4,1fr)}.sx-grid.bento>.sx-card:nth-child(5n+1){grid-column:span 2;grid-row:span 2}.sx-grid.bento>.sx-card:nth-child(5n+4){grid-column:span 2}
.sx-grid.bento>.sx-card:nth-child(5n+1)>button{flex:1}.sx-grid.bento>.sx-card:nth-child(5n+1) .sx-pic{aspect-ratio:auto;height:100%;min-height:260px}}
.sx-ticker{margin-top:var(--s-sec);overflow:hidden;border-block:1px solid var(--s-line);padding:14px 0;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.sx-ticker .tk{display:flex;gap:34px;width:max-content;font-family:var(--s-head);font-weight:var(--s-hw);font-size:clamp(20px,3.4vw,32px);animation:sxtick 32s linear infinite;white-space:nowrap}
.sx-ticker .tk i{font-style:normal;color:var(--s-p)}.sx-ticker:hover .tk{animation-play-state:paused}
@keyframes sxtick{to{transform:translateX(-50%)}}
.sx-cta{margin-top:var(--s-sec);padding:clamp(28px,6vw,56px);border-radius:var(--s-r);background:var(--s-p);color:var(--s-onp);display:grid;gap:12px;justify-items:start;position:relative;overflow:hidden}
.sx-cta:after{content:"";position:absolute;right:-60px;top:-60px;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.14)}
.sx-cta h2{font-size:clamp(26px,5vw,44px)}.sx-cta .sx-btn{background:var(--s-onp);color:var(--s-p)}
/* ---- Pro looks ---- */
.sx-look-glass{background:radial-gradient(700px 420px at 12% -5%,color-mix(in srgb,var(--s-p) 40%,transparent),transparent),radial-gradient(600px 420px at 95% 30%,color-mix(in srgb,var(--s-p) 24%,#7c3aed 30%),transparent),var(--s-bg)}
.sx-look-glass .sx-card,.sx-look-glass .sx-tile,.sx-look-glass .sx-stats,.sx-look-glass .sx-pay,.sx-look-glass .sx-sheet{background:color-mix(in srgb,var(--s-card) 52%,transparent);backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);border-color:color-mix(in srgb,var(--s-fg) 14%,transparent);box-shadow:0 12px 40px -20px rgba(0,0,0,.35)}
.sx-look-glass .sx-nav{background:color-mix(in srgb,var(--s-bg) 55%,transparent);backdrop-filter:blur(14px)}
.sx-look-glass .sx-btn{box-shadow:0 10px 30px -10px color-mix(in srgb,var(--s-p) 80%,transparent)}
.sx-look-brutal .sx-card,.sx-look-brutal .sx-tile,.sx-look-brutal .sx-stats,.sx-look-brutal .sx-pay,.sx-look-brutal .sx-cta,.sx-look-brutal .sx-pic,.sx-look-brutal .sx-in,.sx-look-brutal .sx-sheet{border-radius:4px}
.sx-look-brutal h1,.sx-look-brutal h2,.sx-look-brutal h3{text-transform:uppercase;letter-spacing:-.01em}
.sx-look-brutal .sx-card,.sx-look-brutal .sx-tile,.sx-look-brutal .sx-stats,.sx-look-brutal .sx-pay,.sx-look-brutal .sx-cta,.sx-look-brutal .sx-pic{border:2px solid var(--s-fg);box-shadow:6px 6px 0 var(--s-fg)}
.sx-look-brutal .sx-card .sx-pic{box-shadow:none;border:0;border-bottom:2px solid var(--s-fg)}
.sx-look-brutal .sx-card:hover,.sx-look-brutal .sx-tile:hover{transform:translate(-3px,-3px);box-shadow:9px 9px 0 var(--s-fg)}
.sx-look-brutal .sx-btn{border:2px solid var(--s-fg);box-shadow:4px 4px 0 var(--s-fg);border-radius:4px}.sx-look-brutal .sx-btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 var(--s-fg)}
.sx-look-brutal .sx-btn.ghost{background:var(--s-bg)}.sx-look-brutal .sx-nav{border-bottom:2px solid var(--s-fg)}.sx-look-brutal .sx-hero.full .sx-pic{box-shadow:none;border:0}
.sx-look-brutal .sx-bar{border-bottom:2px solid var(--s-fg)}
.sx-look-aurora{background:linear-gradient(120deg,color-mix(in srgb,var(--s-p) 30%,var(--s-bg)),var(--s-bg) 35%,color-mix(in srgb,#8b5cf6 22%,var(--s-bg)) 70%,color-mix(in srgb,var(--s-p) 24%,var(--s-bg)));background-size:300% 300%}
.sx-look-aurora .sx-card,.sx-look-aurora .sx-tile,.sx-look-aurora .sx-stats{background:color-mix(in srgb,var(--s-card) 70%,transparent);border-color:color-mix(in srgb,var(--s-p) 35%,var(--s-line))}
.sx-look-aurora h1{background:linear-gradient(90deg,var(--s-fg),color-mix(in srgb,var(--s-p) 80%,var(--s-fg)));-webkit-background-clip:text;background-clip:text;color:transparent}
.sx-look-aurora .sx-hero.full h1{background:none;color:#fff}
.sx-look-aurora .sx-btn{box-shadow:0 0 28px -4px color-mix(in srgb,var(--s-p) 75%,transparent)}
.sx-look-luxe .sx-pic,.sx-look-luxe .sx-cta,.sx-look-luxe .sx-in,.sx-look-luxe .sx-sheet{border-radius:2px}
.sx-look-luxe h1,.sx-look-luxe h2{font-weight:400;letter-spacing:-.02em}.sx-look-luxe .sx-hero h1{font-size:clamp(38px,7vw,70px)}
.sx-look-luxe .sx-card,.sx-look-luxe .sx-tile,.sx-look-luxe .sx-stats{border:0;background:transparent;border-radius:0;border-top:1px solid var(--s-fg)}
.sx-look-luxe .sx-card:hover{transform:none;box-shadow:none}.sx-look-luxe .sx-card .body{padding-inline:0}
.sx-look-luxe .sx-tag{letter-spacing:.24em;font-weight:500}.sx-look-luxe .sx-nav button{text-transform:uppercase;letter-spacing:.14em;font-size:12px}
.sx-look-luxe .sx-btn{background:transparent;color:var(--s-fg);border:1px solid var(--s-fg);border-radius:0;text-transform:uppercase;letter-spacing:.16em;font-size:13px}.sx-look-luxe .sx-btn:hover{background:var(--s-fg);color:var(--s-bg);filter:none}
.sx-look-luxe .sx-cta .sx-btn{color:var(--s-onp);border-color:var(--s-onp);background:transparent}.sx-look-luxe .sx-cta .sx-btn:hover{background:var(--s-onp);color:var(--s-p)}
.sx-look-luxe .sx-hero.full .sx-btn{color:#fff;border-color:#fff}.sx-look-luxe .sx-hero.full .sx-btn:hover{background:#fff;color:#111}
.sx-look-luxe .sx-sec>h2{text-align:center;font-size:clamp(26px,4vw,38px)}.sx-look-luxe .sx-sec>.sx-sub{text-align:center}
.sx-look-luxe .sx-sec{margin-top:calc(var(--s-sec) * 1.35)}
/* ---- Motion (only active once the page script adds .sx-m, so nothing is hidden if scripts are off) ---- */
.sx-m .sxr{opacity:0}
.sx-m .sxr.sxr-in{opacity:1;animation:sxin .7s cubic-bezier(.2,.7,.2,1) var(--d,0s) backwards}
.sx-m-subtle .sxr.sxr-in{animation-name:sxin2;animation-duration:.5s}
@keyframes sxin{from{opacity:0;transform:translateY(22px)}}@keyframes sxin2{from{opacity:0;transform:translateY(10px)}}
.sx-w{display:inline-block;margin-right:.26em;opacity:0;transform:translateY(.5em);animation:sxword .7s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:calc(var(--i)*70ms + 120ms)}
@keyframes sxword{to{opacity:1;transform:none}}
.sx-m-lively .sx-hero .sx-pic img{animation:sxdrift 20s ease-in-out infinite alternate}
@keyframes sxdrift{from{transform:scale(1.03)}to{transform:scale(1.13) translate(-1.5%,-1%)}}
.sx-m-lively .sx-card:hover{transform:translateY(-8px) rotate(-.4deg)}
.sx-m-lively .sx-btn{position:relative;overflow:hidden}
.sx-m-lively .sx-btn:before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);transform:translateX(-120%);transition:transform .7s}
.sx-m-lively .sx-btn:hover:before{transform:translateX(120%)}
.sx-m-lively.sx-look-aurora{animation:sxflow 16s ease-in-out infinite alternate}
@keyframes sxflow{to{background-position:100% 50%}}
.sx-m-lively .sx-hero.spotlight .sx-pic{animation:sxfloat 7s ease-in-out infinite alternate}
@keyframes sxfloat{from{transform:rotate(2.2deg) translateY(0)}to{transform:rotate(1deg) translateY(-12px)}}
.sx-m-lively .sx-cta:after{animation:sxpulse 6s ease-in-out infinite alternate}
@keyframes sxpulse{to{transform:scale(1.5) translate(-10px,10px)}}
@media(prefers-reduced-motion:reduce){.sx-ticker .tk{animation:none}.sx-ticker{overflow-x:auto}.sx-w{opacity:1;transform:none}.sx-m .sxr{opacity:1}}
@media(prefers-reduced-motion:reduce){.sx *{animation:none!important;transition:none!important}}
/* ===== Summit: full-screen enterprise layout ===== */
.sx-summit .sx-note{position:relative;z-index:9}
.sx-sm-hero{position:relative;min-height:max(560px,100svh);color:#fff;display:flex;align-items:center;overflow:hidden;background:#0b0d10}
.sx-sm-hero .slide{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease}.sx-sm-hero .slide.on{opacity:1}
.sx-sm-hero .slide .sx-pic{position:absolute;inset:0;border-radius:0;aspect-ratio:auto}
.sx-sm-hero .slide.on .sx-pic{animation:sxkb 14s ease-out both}
@keyframes sxkb{from{transform:scale(1.02)}to{transform:scale(1.09)}}
.sx-sm-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,.08) 70%),linear-gradient(180deg,rgba(0,0,0,.1),rgba(0,0,0,.5))}
.sx-sm-hero .txt{position:relative;z-index:2;padding:120px 22px 110px;max-width:1180px;margin:0 auto;width:100%}
.sx-sm-hero h1{font-family:var(--s-head);font-weight:700;font-size:clamp(38px,6.4vw,84px);line-height:1.04;max-width:12em;text-shadow:0 4px 30px rgba(0,0,0,.45)}
.sx-sm-hero p.lead{margin-top:16px;max-width:34em;font-size:clamp(16px,1.6vw,20px);color:rgba(255,255,255,.9)}
.sx-sm-hero .sx-row{margin-top:26px}
@media(min-width:900px){.sx-sm-hero .txt{padding:150px 44px 120px}}
.sx-fh{position:relative;z-index:30;display:flex;align-items:center;gap:8px;margin:14px 14px 0;padding:8px 10px 8px 16px;border-radius:24px;background:color-mix(in srgb,var(--s-card) 88%,transparent);color:var(--s-fg);border:1px solid var(--s-line);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 30px -14px rgba(0,0,0,.35)}
.sx-fh.over{position:absolute;top:0;left:0;right:0;margin:14px;background:rgba(12,14,18,.38);color:#fff;border-color:rgba(255,255,255,.2)}
.sx-fh .sx-brand{flex:0 1 auto;color:inherit}
.fh-nav{display:none;margin-left:auto;gap:2px;align-items:center}
.fh-nav button{background:none;border:0;color:inherit;font-weight:600;font-size:15px;min-height:44px;padding:0 12px;cursor:pointer;opacity:.9;border-bottom:2px solid transparent}
.fh-nav button[aria-current=page]{border-bottom-color:var(--s-p);opacity:1}.sx-fh.over .fh-nav button[aria-current=page]{border-bottom-color:#fff}
.sx-sm-cta{background:var(--s-p);color:var(--s-onp);border:0;min-height:44px;padding:0 20px;font-weight:700;cursor:pointer;border-radius:999px;margin-left:8px;white-space:nowrap}
.fh-burger{margin-left:auto;display:flex;align-items:center;gap:8px;background:none;border:1px solid currentColor;border-radius:999px;min-width:44px;min-height:44px;padding:0 14px;color:inherit;font-size:18px;font-weight:600;cursor:pointer}
.fh-basket{background:none;border:1px solid currentColor;border-radius:999px;min-height:44px;padding:0 14px;color:inherit;font-weight:600;cursor:pointer}
.sx-fh.dd{display:grid;grid-template-columns:1fr auto 1fr;padding:8px 10px}
.sx-fh.dd .fh-burger{margin:0}.sx-fh.dd.side-right .fh-burger{justify-self:end}.sx-fh.dd.side-left .fh-burger{justify-self:start}
.sx-fh.dd .fh-basket{justify-self:start}.sx-fh.dd.side-left .fh-basket{justify-self:end}
.fh-logo{display:flex;justify-content:center}
.fh-menu{position:absolute;top:calc(100% + 8px);width:min(92vw,320px);background:var(--s-card);color:var(--s-fg);border:1px solid var(--s-line);border-radius:22px;padding:10px;display:flex;flex-direction:column;box-shadow:0 24px 60px -20px rgba(0,0,0,.5)}
.fh-menu.at-right{right:0}.fh-menu.at-left{left:0}
.fh-menu button:not(.sx-sm-cta){background:none;border:0;color:inherit;text-align:left;font-size:17px;min-height:46px;padding:0 14px;border-radius:14px;cursor:pointer}
.fh-menu button:not(.sx-sm-cta):hover,.fh-menu button[aria-current=page]{background:color-mix(in srgb,var(--s-p) 14%,transparent)}
.fh-menu .sub{font-size:15px;color:var(--s-mut)}.fh-menu hr{border:0;border-top:1px solid var(--s-line);margin:6px 8px}
.fh-menu .wide{margin:8px 0 0;width:100%}
@media(min-width:900px){.sx-fh.inline .fh-nav{display:flex}.sx-fh.inline .fh-burger{display:none}.fh-menu .only-sm{display:none}.sx-fh{padding-left:22px;margin:18px 28px 0}.sx-fh.over{margin:18px 28px}}
.s3d{position:absolute;inset:0;z-index:2;outline:none}.s3d:focus-visible{box-shadow:inset 0 0 0 3px var(--s-p)}.s3d-fb{position:absolute;inset:18% 20%}
.sx-orb{position:relative;min-height:100svh;overflow:hidden;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;--orb-ink:rgba(255,255,255,.13);background:#0c0f14}
.sx-orb .scenepic{position:absolute;inset:0;background-size:cover;background-position:center}.sx-orb .scenepic:after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.3)}
.sc-studio{background:radial-gradient(70% 60% at 50% 38%,#ffffff,#d9dee6 60%,#aab3c0)!important;color:#14171c!important;--orb-ink:rgba(20,30,50,.09)}
.sc-aurora{background:radial-gradient(60% 50% at 20% 25%,#7c3aed99,transparent 60%),radial-gradient(55% 50% at 85% 30%,#06b6d499,transparent 60%),radial-gradient(70% 60% at 50% 100%,#ec489955,transparent 60%),#0b0b1e!important}
.sc-sunset{background:linear-gradient(180deg,#ffb36b,#ff6f61 45%,#9b2c6f 100%)!important}
.sc-midnight{background:radial-gradient(60% 55% at 50% 40%,#27407a,#0a1226 70%,#05070f)!important}
.sc-mint{background:radial-gradient(70% 60% at 50% 36%,#f4fffa,#bfeee0 62%,#7cc9b1)!important;color:#0e2a22!important;--orb-ink:rgba(8,60,45,.1)}
.sx-orb:before{content:"";position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(180deg,transparent,rgba(0,0,0,.28));pointer-events:none;z-index:1}
.sx-orb .arc{position:absolute;left:0;right:0;top:9%;z-index:1;pointer-events:none;font-weight:inherit}
.sx-orb .arc svg{display:block;width:min(1200px,118vw);margin:0 auto;overflow:visible}
.sx-orb .arc text{font-family:var(--s-head);font-weight:800;fill:var(--orb-ink);letter-spacing:.02em}
.orb-ui{position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 16px 30px;text-align:center;pointer-events:none}
.orb-ui>*{pointer-events:auto}
.orb-name{display:flex;gap:12px;align-items:baseline;justify-content:center;font-family:var(--s-head);font-size:clamp(20px,3vw,30px);text-shadow:0 2px 16px rgba(0,0,0,.25)}
.orb-name span{font-size:.7em;opacity:.85}
.orb-ctl{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}
.orb-ctl .sx-btn.ghost{border-color:currentColor;color:inherit}
.orb-arrow{width:46px;height:46px;border-radius:50%;border:1px solid currentColor;background:rgba(255,255,255,.12);color:inherit;font-size:26px;cursor:pointer;line-height:1}
.orb-nav{display:flex;align-items:center;gap:14px}.orb-nav .orb-dots{position:static;left:auto;right:auto;bottom:auto;margin:0;gap:12px}.sc-studio .orb-dots button,.sc-mint .orb-dots button{background:rgba(0,0,0,.28)}.sc-studio .orb-dots button[aria-current=true],.sc-mint .orb-dots button[aria-current=true]{background:#111}
@media(max-width:600px){.fh-burger .fh-bl{display:none}}

.sx-sm-dots{position:absolute;z-index:3;left:0;right:0;bottom:28px;display:flex;justify-content:center;gap:10px}
.sx-sm-dots button{width:12px;height:12px;border-radius:50%;border:0;padding:0;background:rgba(255,255,255,.45);cursor:pointer;position:relative}
.sx-sm-dots button:before{content:"";position:absolute;inset:-16px}
.sx-sm-dots button[aria-current=true]{background:#fff;transform:scale(1.25)}

/* ===== Orbit: floating 3D motion ===== */
@keyframes sxspin{to{transform:translate(-50%,-50%) rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.sx-orb .ring{animation:none}.sx-sm-hero .slide .sx-pic{animation:none!important}}


/* ===== Folio: portfolio layout ===== */
.fo-in{max-width:1080px;margin:0 auto;padding:0 18px}
.fo-sec{padding:72px 0;position:relative}
.fo-sec.has-bg{background:linear-gradient(rgba(0,0,0,var(--bgd)),rgba(0,0,0,var(--bgd))),var(--bgi) center/cover no-repeat;color:#fff}
.fo-sec.has-bg .sx-btn.ghost{color:#fff;border-color:rgba(255,255,255,.7)}
.fo-sec.has-bg h2,.fo-sec.has-bg h3,.fo-sec.has-bg b{color:#fff}
.fo-sec.has-bg p,.fo-sec.has-bg .fo-bar span,.fo-sec.has-bg .fo-m{color:rgba(255,255,255,.85)}
.fo-sec.has-bg .fo-stats span,.fo-sec.has-bg .fo-q figcaption{color:rgba(255,255,255,.85)}
.fo-sec.has-bg .sx-tag{color:#fff;opacity:.85}
.fo-sec.has-bg .fo-rate,.fo-sec.has-bg .fo-q figure{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.3)}
.fo-hero{padding:56px 0 64px}
.fo-hgrid{display:grid;gap:36px;align-items:center}
.fo-eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--s-mut);margin:0 0 18px}
.fo-eyebrow i{width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px rgba(34,197,94,.25)}
.fo-hero h1{font-size:clamp(40px,9.5vw,108px);line-height:.98;letter-spacing:-.035em;font-weight:800;text-wrap:balance}
.fo-by{margin:18px 0 0;font-size:18px;color:var(--s-mut)}.fo-by b{color:var(--s-p)}
.fo-lead{margin:16px 0 26px;font-size:18px;max-width:36em;color:var(--s-mut)}
.fo-hero.has-bg .fo-lead,.fo-hero.has-bg .fo-by,.fo-hero.has-bg .fo-eyebrow{color:rgba(255,255,255,.88)}
.fo-hero.has-bg .fo-by b{color:#fff}
.fo-portrait .sx-pic{aspect-ratio:4/5;border-radius:999px 999px var(--s-r) var(--s-r);box-shadow:0 30px 60px -24px rgba(0,0,0,.45)}
@media(min-width:820px){.fo-hgrid{grid-template-columns:1.35fr .65fr}.fo-sec{padding:104px 0}.fo-hero{padding:80px 0 88px}.fo-in{padding:0 28px}}
.fo-mq{overflow:hidden;border-block:1px solid var(--s-line);padding:18px 0;background:var(--s-card)}
.fo-mq .tk{display:flex;gap:34px;width:max-content;white-space:nowrap;animation:fomq 32s linear infinite;font-size:clamp(20px,3.2vw,30px);font-weight:700;letter-spacing:-.01em}
.fo-mq i{color:var(--s-p);font-style:normal;margin-left:34px}
@keyframes fomq{to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.fo-mq .tk{animation:none}}
.fo-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:38px;border-bottom:1px solid var(--s-line);padding-bottom:14px}
.fo-head h2{font-size:clamp(30px,6vw,56px);letter-spacing:-.03em}.fo-head p{margin:0;color:var(--s-mut);font-size:14px;letter-spacing:.08em;text-transform:uppercase}
.fo-sec.has-bg .fo-head{border-color:rgba(255,255,255,.35)}
.fo-proj{display:grid;gap:64px}
.fo-row{display:grid;gap:22px;align-items:center}
.fo-img{all:unset;cursor:pointer;display:block;position:relative;overflow:hidden;border-radius:var(--s-r)}
.fo-img .sx-pic{aspect-ratio:16/10;border-radius:var(--s-r);transition:transform .6s cubic-bezier(.2,.7,.2,1)}.fo-img:hover .sx-pic{transform:scale(1.05)}
.fo-meta{display:grid;gap:8px;align-content:center}
.fo-num{font-size:clamp(44px,8vw,84px);font-weight:800;line-height:1;color:transparent;-webkit-text-stroke:1.5px var(--s-p);letter-spacing:-.04em}
.fo-meta h3{font-size:clamp(24px,4vw,38px);letter-spacing:-.02em;line-height:1.1}.fo-meta p{margin:0;color:var(--s-mut)}.fo-meta .fo-m{font-size:14px}
@media(min-width:820px){.fo-row{grid-template-columns:1.25fr 1fr;gap:48px}.fo-row.alt{grid-template-columns:1fr 1.25fr}.fo-row.alt .fo-img{order:2}}
.fo-two{display:grid;gap:26px}.fo-two>h2{font-size:clamp(32px,6vw,60px);letter-spacing:-.03em}
.fo-two p{font-size:18px;margin:0}
@media(min-width:820px){.fo-two{grid-template-columns:.8fr 1.2fr;gap:56px}}
.fo-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:18px;margin-top:30px}
.fo-stats b,.fo-stats .sx-count{font-size:clamp(30px,5vw,48px);font-weight:800;color:var(--s-p);display:block;letter-spacing:-.03em;line-height:1}
.fo-stats span{display:block;color:var(--s-mut);font-size:14px;margin-top:6px}
.fo-sec.has-bg .fo-stats b,.fo-sec.has-bg .fo-stats .sx-count{color:#fff}
.fo-bar{margin-bottom:18px}.fo-bar>div{display:flex;justify-content:space-between;gap:10px;margin-bottom:8px}.fo-bar span{color:var(--s-mut);font-size:14px}
.fo-bar i{display:block;height:8px;border-radius:99px;background:var(--s-line);overflow:hidden}.fo-bar u{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--s-p),color-mix(in srgb,var(--s-p) 55%,#fff));text-decoration:none}
.fo-rate{margin-top:28px;padding:22px;border:1px solid var(--s-line);border-radius:var(--s-r);background:var(--s-card)}.fo-rate h3{font-size:clamp(26px,4vw,36px);margin:6px 0}.fo-rate p{font-size:15px}
.fo-vids{display:grid;gap:26px}@media(min-width:820px){.fo-vids{grid-template-columns:repeat(2,1fr)}.fo-vids .fo-vid:first-child:nth-last-child(odd){grid-column:1/-1}}
.fo-vf{aspect-ratio:16/9;background:#000;border-radius:var(--s-r);overflow:hidden}.fo-vf iframe,.fo-vf video{width:100%;height:100%;border:0;display:block}
.fo-vid h3{margin:12px 0 0;font-size:20px}
.fo-strip{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:12px}
.fo-strip button{all:unset;cursor:pointer;flex:0 0 min(78%,320px);scroll-snap-align:start}.fo-strip .sx-pic{aspect-ratio:4/5;border-radius:var(--s-r)}.fo-strip span{display:block;margin-top:8px;font-size:14px;color:var(--s-mut)}
.fo-sec.has-bg .fo-strip span{color:rgba(255,255,255,.85)}
.fo-q{display:grid;gap:20px}@media(min-width:820px){.fo-q{grid-template-columns:repeat(2,1fr)}}
.fo-q figure{margin:0;padding:26px;border:1px solid var(--s-line);border-radius:var(--s-r);background:var(--s-card)}.fo-q blockquote{margin:0;font-size:20px;line-height:1.4}.fo-q figcaption{margin-top:14px;color:var(--s-mut);font-size:14px}
.fo-contact{text-align:center;background:var(--s-p);color:var(--s-onp)}
.fo-contact:not(.has-bg) h2,.fo-contact:not(.has-bg) p{color:var(--s-onp)}
.fo-contact h2{font-size:clamp(34px,7vw,76px);letter-spacing:-.035em;line-height:1;max-width:14em;margin:0 auto}
.fo-contact p{margin:16px 0 28px;font-size:18px;opacity:.92}
.fo-contact:not(.has-bg) .sx-btn{background:var(--s-onp);color:var(--s-p)}
.fo-contact:not(.has-bg) .sx-btn.ghost{background:transparent;color:var(--s-onp);border:1px solid var(--s-onp)}
.sx-folio .sx-wrap{padding-top:var(--s-pad)}
.sx-bp{--bp-mono:ui-monospace,"IBM Plex Mono",SFMono-Regular,Menlo,Consolas,monospace}
.sx-bp .bp-mono{font-family:var(--bp-mono);text-transform:uppercase;letter-spacing:.08em;font-size:12px;font-weight:500}
.bp-in{max-width:1180px;margin:0 auto;padding:0 20px}
.bp-sec{padding:76px 0;position:relative;border-top:1px solid var(--s-line)}
.bp-sec.has-bg{background:linear-gradient(rgba(0,0,0,var(--bgd)),rgba(0,0,0,var(--bgd))),var(--bgi) center/cover no-repeat;color:#fff}
.bp-sec.has-bg h2,.bp-sec.has-bg h3,.bp-sec.has-bg b,.bp-sec.has-bg dd,.bp-sec.has-bg .bp-lead{color:#fff}
.bp-sec.has-bg .sx-btn.ghost{color:#fff;border-color:rgba(255,255,255,.7)}
.bp-sec.has-bg .bp-mono,.bp-sec.has-bg p,.bp-sec.has-bg figcaption,.bp-sec.has-bg .fo-stats span{color:rgba(255,255,255,.85)}
.bp-hero{border-top:0;padding-top:56px}
.bp-top{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:28px}.bp-top .bp-mono{color:var(--s-mut)}
.bp-hero h1{font-size:clamp(44px,10vw,120px);line-height:.95;letter-spacing:-.05em;font-weight:700;margin:0 0 40px;max-width:11em}
.bp-hero h1 em{font-style:normal;color:var(--s-p)}
.bp-hgrid{display:grid;gap:32px}@media(min-width:820px){.bp-hgrid{grid-template-columns:1.2fr 1fr;align-items:start}}
.bp-lead{font-size:18px;line-height:1.55;color:var(--s-mut);margin:0 0 24px;max-width:34em}
.bp-spec{margin:0;border-top:1px solid var(--s-fg)}.bp-spec div{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--s-line)}.bp-spec dt{color:var(--s-mut)}.bp-spec dd{margin:0;text-align:right;font-weight:600}
.bp-sec.has-bg .bp-spec{border-color:rgba(255,255,255,.6)}.bp-sec.has-bg .bp-spec div{border-color:rgba(255,255,255,.3)}
.bp-mq{background:#0a0a0a;color:#fff;overflow:hidden;padding:16px 0;font-family:var(--bp-mono);text-transform:uppercase;letter-spacing:.1em;font-size:13px}
.bp-mq .tk{display:flex;gap:26px;width:max-content;animation:fomq 34s linear infinite}.bp-mq span{white-space:nowrap}.bp-mq i{font-style:normal;color:var(--s-p);margin-left:20px}
@media(prefers-reduced-motion:reduce){.bp-mq .tk{animation:none}}
.bp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:36px;flex-wrap:wrap}
.bp-head h2,.bp-two h2,.bp-end h2{font-size:clamp(32px,6vw,64px);letter-spacing:-.04em;line-height:1;margin:6px 0 0}
.bp-tag{color:var(--s-p);margin:0}.bp-link{all:unset;cursor:pointer;border-bottom:1px solid currentColor;font-family:var(--bp-mono);text-transform:uppercase;font-size:12px;letter-spacing:.08em}
.bp-proj{display:grid;gap:34px}@media(min-width:760px){.bp-proj{grid-template-columns:repeat(2,1fr)}}
.bp-img{all:unset;cursor:pointer;display:block;position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:4px;width:100%}.bp-img .sx-pic{width:100%;height:100%}
.bp-badge{position:absolute;top:12px;left:12px;background:#fff;color:#0a0a0a;padding:5px 9px;border-radius:3px}
.bp-ct{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:14px}.bp-ct h3{margin:0;font-size:24px;letter-spacing:-.02em}.bp-ct .bp-mono{color:var(--s-mut)}
.bp-cm p{color:var(--s-mut);margin:8px 0 0;line-height:1.5}
.bp-two{display:grid;gap:40px}@media(min-width:820px){.bp-two{grid-template-columns:1fr 1.2fr;align-items:start}}
.bp-list,.bp-steps{list-style:none;margin:0;padding:0}
.bp-list li{display:grid;grid-template-columns:48px 1fr;gap:12px;padding:22px 0;border-top:1px solid var(--s-line)}.bp-list li:last-child{border-bottom:1px solid var(--s-line)}.bp-list h3{margin:0;font-size:24px;letter-spacing:-.02em}.bp-list .bp-mono{color:var(--s-mut)}.bp-list p{margin:6px 0 0}
.bp-rate{margin-top:26px;padding:20px;border:1px solid var(--s-line)}.bp-rate h3{font-size:30px;margin:6px 0}.bp-rate p{margin:0;color:var(--s-mut)}
.bp-sec.has-bg .bp-list li,.bp-sec.has-bg .bp-rate,.bp-sec.has-bg .bp-steps li{border-color:rgba(255,255,255,.35)}
.bp-steps{display:grid;gap:0}@media(min-width:820px){.bp-steps{grid-template-columns:repeat(4,1fr)}}
.bp-steps li{padding:22px 18px 26px 0;border-top:2px solid var(--s-fg)}.bp-steps h3{font-size:26px;margin:12px 0 8px;letter-spacing:-.02em}.bp-steps p{margin:0;color:var(--s-mut);line-height:1.5}.bp-steps .bp-mono{color:var(--s-mut)}
.bp-pic{aspect-ratio:4/5;overflow:hidden;border-radius:4px}.bp-pic .sx-pic{width:100%;height:100%}
.bp-sec.bp-end,.sx-bp .bp-end{background:#0a0a0a;color:#fff;text-align:left;padding:96px 0}.bp-end h2,.bp-end p{color:#fff}.bp-end p{opacity:.85;max-width:34em}.bp-end .bp-tag{color:var(--s-p)}
.bp-end .sx-btn{background:#fff;color:#0a0a0a}.bp-end .sx-btn.ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.6)}
.sx-bp .sx-foot{background:#0a0a0a;color:#fff}.sx-bp .sx-foot,.sx-bp .sx-foot *{color:rgba(255,255,255,.88)!important;border-color:rgba(255,255,255,.2)}.bp-img .sx-badge{top:auto;bottom:12px;left:12px;right:auto}
.bp-float{position:sticky;bottom:16px;display:flex;justify-content:flex-end;padding:0 16px;height:0;overflow:visible;z-index:5}
.bp-pill{all:unset;cursor:pointer;position:relative;top:-52px;background:#0a0a0a;color:#fff;padding:12px 18px;border-radius:99px;box-shadow:0 8px 24px rgba(0,0,0,.3);font-family:var(--bp-mono);text-transform:uppercase;letter-spacing:.08em;font-size:12px}.bp-pill i{font-style:normal;color:var(--s-p)}
.sx-bk-pop .sx-btn,.sx-bk-pop .sx-card,.sx-bk-pop .fo-rate,.sx-bk-pop .fo-q figure{border:2px solid #000;box-shadow:4px 4px 0 #000}.sx-bk-pop .sx-btn:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 #000}
.sx-bk-swiss .sx-card,.sx-bk-swiss .sx-stats,.sx-bk-swiss .sx-btn.ghost{border:1px solid var(--s-fg)}.sx-bk-swiss h1,.sx-bk-swiss h2{letter-spacing:-.04em}
.sx-bk-noir .sx-tag,.sx-bk-gallery .sx-tag,.sx-bk-boutique .sx-tag{text-transform:uppercase;letter-spacing:.14em;font-size:11px}
.sx-bk-bold h1{font-size:clamp(40px,7vw,84px)}
.sx-bk-craft .sx-btn{border-radius:99px}
.sx-sm-hero .bgv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.sx-sm-hero .txt{display:flex;flex-direction:column;justify-content:center;min-height:max(560px,100svh);padding-top:96px;padding-bottom:90px}
.sx-sm-hero .sx-btn{border-radius:3px;padding-inline:26px}
.sx-sm-hero:after{background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 22%),linear-gradient(90deg,rgba(0,0,0,.5),rgba(0,0,0,.05) 75%)}
.sx-sh{margin:0!important;padding:14px 18px!important;border-radius:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:0!important;border-bottom:1px solid var(--s-line)!important;background:var(--s-card)}
.sx-sh.over{position:relative!important;top:auto!important;left:auto!important;right:auto!important;margin:0 0 -76px!important;background:transparent!important;border-bottom-color:transparent!important;color:#fff}
.sx-sh .sh-right{margin-left:auto;display:flex;align-items:center;gap:6px}
.sx-sh .sx-sm-cta{border-radius:3px;display:none}
.sx-sh .fh-burger{display:flex;margin:0}
.sx-sh .fh-nav{margin-left:0}
@media(min-width:900px){.sx-sh.over{margin-bottom:-84px!important}.sx-sh{padding:18px 40px!important}.sx-sh .fh-nav{display:flex}.sx-sh .sx-sm-cta{display:inline-flex;align-items:center}.sx-sh .sh-mcta{display:none}}
@media(max-width:899px){.sx-sh .sh-mcta{display:block}}
.sx-sh .fh-nav button[aria-current=page]{color:var(--s-p);border-bottom-color:transparent}
.sx-sh .fh-burger{border-color:transparent;font-size:22px}
`;
