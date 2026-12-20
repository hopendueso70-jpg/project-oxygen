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
.sx-foot{margin-top:56px;padding:28px 18px;border-top:1px solid var(--s-line);color:var(--s-mut);font-size:14px;display:grid;gap:4px}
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
@media(prefers-reduced-motion:reduce){.sx *{animation:none!important;transition:none!important}}
`;
