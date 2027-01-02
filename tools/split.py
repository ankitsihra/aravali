import re,json,html,shutil,os,sys
SRC='/home/user/aravali-live/';OUT='/home/user/aravalli-new/';BASE=sys.argv[1] if len(sys.argv)>1 else 'https://aravalli.github.io/'
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT+'hi')
PAGES=['home','origins','wildlife','people','why','threats','cases','barkhara','fly','about']
FILE=dict(home='index.html',origins='origins.html',wildlife='wildlife.html',people='people.html',why='why-it-matters.html',threats='threats.html',cases='mining-cases.html',barkhara='barkhara.html',fly='map.html',about='about.html')
META={'en':{
'home':('Aravalli','The Aravalli hills: how they formed, what lives there, who lives there, why they matter and what threatens them.'),
'origins':('How the Aravalli hills were made | Aravalli','How old the Aravalli hills are, how they were made, and the old zinc furnaces of Zawar.'),
'wildlife':('Wildlife and thirteen sanctuaries of the Aravalli','Leopards, tigers, sloth bears and wolves, and thirteen sanctuaries from Asola Bhatti in Delhi to Mount Abu and Jessore, with a map.'),
'people':('People and communities of the Aravalli hills','Meena, Bhil, Garasia, Raika, Kathodi, Gujjar and Meo, and the potters of Molela: communities of the Aravalli hills.'),
'why':('Why the Aravalli hills matter: water, dust and rain','What the Aravalli does for water, for the desert edge and for the cities beside it.'),
'threats':('Threats to the Aravalli: mining, the 100-metre rule and the courts','What is happening to the Aravalli, what the Supreme Court is deciding, and what to do if you see a hill being cut.'),
'cases':('Illegal mining in the Aravalli: fifteen cases, hill by hill','Fifteen places in Rajasthan, Haryana, Delhi and Gujarat where Aravalli hills have been cut, with sources and a map.'),
'barkhara':('Barkhara hill, Papad, Jamwa Ramgarh: mining in 2010 and now','Barkhara, a hill near Papad village beside Jamwa Ramgarh sanctuary in Jaipur district, seen from above in 2010 and now, and from the ground in December 2026.'),
'fly':('3D map of the Aravalli, from Gujarat to Delhi','Fly over the Aravalli in 3D, drag the 100-metre line, follow a raindrop, and find sanctuaries and mining cases.'),
'about':('About this site and its sources | Aravalli','Who made this site, where its facts come from, how far to trust them, and how to write to us.')},
'hi':{
'home':('अरावली','अरावली के पहाड़: कैसे बने, कौन यहाँ बसता है, हमें इनकी ज़रूरत क्यों है, और इन पर क्या बीत रही है।'),
'origins':('अरावली के पहाड़ कैसे बने | अरावली','अरावली कितनी पुरानी है, ये पहाड़ कैसे बने, और जावर की पुरानी जस्ता भट्ठियों की कहानी।'),
'wildlife':('अरावली के जंगल, जानवर और तेरह अभयारण्य','तेंदुए, बाघ, भालू और भेड़िये, और दिल्ली के असोला भाटी से माउंट आबू और जेसोर तक तेरह अभयारण्य, नक़्शे के साथ।'),
'people':('अरावली के लोग और समाज','मीणा, भील, गरासिया, राईका, कथौड़ी, गुर्जर और मेव, और मोलेला के कुम्हार: अरावली में बसे समाज।'),
'why':('अरावली क्यों ज़रूरी है: पानी, धूल और बारिश','पानी के लिए, रेगिस्तान के किनारे और आसपास के शहरों के लिए अरावली क्या करती है।'),
'threats':('अरावली पर ख़तरे: खनन, 100 मीटर का नियम और अदालत','अरावली के साथ क्या हो रहा है, सुप्रीम कोर्ट में क्या चल रहा है, और पहाड़ कटता दिखे तो क्या करें।'),
'cases':('अरावली में अवैध खनन: पंद्रह मामले, पहाड़ी-दर-पहाड़ी','राजस्थान, हरियाणा, दिल्ली और गुजरात की पंद्रह जगहें जहाँ अरावली के पहाड़ काटे गए, स्रोतों और नक़्शे के साथ।'),
'barkhara':('बरखड़ा पहाड़ी, पापड़, जमवा रामगढ़: 2010 में और अब','जयपुर ज़िले में जमवा रामगढ़ अभयारण्य से सटे पापड़ गाँव के पास की पहाड़ी बरखड़ा, 2010 में और अब।'),
'fly':('अरावली का 3D नक़्शा, गुजरात से दिल्ली तक','अरावली के ऊपर से उड़िए, 100 मीटर की लकीर खिसकाइए, बारिश की बूँद के पीछे चलिए, और अभयारण्य व खनन की जगहें देखिए।'),
'about':('इस साइट के बारे में | अरावली','यह साइट किसने बनाई, जानकारी कहाँ से आई, कितना भरोसा करें, और हमें कैसे लिखें।')}}
LD={};ALL={}
for lang,src in(('en','index.html'),('hi','hi.html')):
    s=open(SRC+src).read();up='../' if lang=='hi' else '';d='hi/' if lang=='hi' else ''
    body={m.group(1):m.group(2) for m in re.finditer(r'<section id="(\w+)">(.*?)</section>\n',s,re.S)}
    assert list(body)==[p for p in PAGES if p!='barkhara']
    c=body['cases'];i=c.index('<div id="barkhara">');n=re.search(r'<a class="next" href="#fly">.*?</a>',c);nx=n.group(0);assert i<n.start()
    bk=c[i:n.start()].rstrip();rest=c[:i].rstrip()
    bk,k=re.subn(r'<h2>(.*?)</h2>',r'<h1>\1</h1>',bk,count=1);assert k==1
    body['cases']=rest+'\n<a class="next" href="#barkhara">'+('आगे: बरखड़ा, 2010 में और अब →' if lang=='hi' else 'Next: Barkhara, in 2010 and now →')+'</a>\n'
    body['barkhara']='\n'+bk+'\n'+nx+'\n'
    where={}
    for p,b in body.items():
        where[p]=FILE[p]
        for x in re.findall(r'\sid="([^"]+)"',b):where.setdefault(x,FILE[p]+'#'+x)
    where['home']='./'
    ALL[lang]=where
    def fix(t,p):
        def r(m):
            x=m.group(1);w=where[x]
            if p and w.startswith(FILE[p]+'#'):return 'href="#'+x+'"'
            return 'href="'+w+'"'
        t=re.sub(r'href="#([^"]+)"',r,t)
        return re.sub(r'src="(bk-[^"]+)"',lambda m:'src="'+up+m.group(1)+'"',t)
    head=re.search(r'<header>.*?</header>',s,re.S).group(0);foot=re.search(r'<footer>.*?</footer>',s,re.S).group(0)
    skip={'en':'Skip to the page','hi':'सीधे पन्ने पर'}[lang]
    # places for the 3D map
    pl=[]
    for m in re.finditer(r'<details([^>]*data-x[^>]*)>(.*?)</details>',body['wildlife']+body['cases'],re.S):
        a=dict(re.findall(r'([\w-]+)="([^"]*)"',m.group(1)));tx=lambda t:html.unescape(re.sub(r'<[^>]+>','',t))
        sm=re.search(r'<small>(.*?)</small>',m.group(2),re.S)
        pl.append(dict(id=a['id'],k='mine' if a.get('name')=='case' else 'park',x=float(a['data-x']),y=float(a['data-y']),n=tx(re.search(r'<h3[^>]*>(.*?)</h3>',m.group(2),re.S).group(1)),s=' · '.join(tx(t) for t in re.split(r'<br>',sm.group(1))) if sm else '',u=where[a['id']]))
    assert len(pl)==28,len(pl)
    for p in PAGES:
        t,desc=META[lang][p];e=lambda x:html.escape(x,quote=True);u=lambda l:BASE+('hi/' if l=='hi' else '')+('' if p=='home' else FILE[p])
        h=fix(head,None);on='cases' if p=='barkhara' else p
        h=h.replace(f'<a href="{FILE[on]}">',f'<a href="{FILE[on]}" aria-current="page">')
        other=('../' if lang=='hi' else 'hi/')+('' if p=='home' else FILE[p])
        h,k=re.subn(r'(id="lang" )href="[^"]*"',lambda m:m.group(1)+f'href="{other}"',h);assert k==1
        ld='' if p!='home' or lang=='hi' else '<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"WebSite","name":"Aravalli","alternateName":["Aravalli अरावली","अरावली"],"url":BASE},ensure_ascii=False)+'</script>\n'
        data='' if p!='fly' else '<script type="application/json" id="places">'+json.dumps(pl,ensure_ascii=False).replace('</','<\\/')+'</script>\n<script src="'+up+'map.js?v=3"></script>'
        old='' if p!='home' else '<script>window.moved='+json.dumps({k:v for k,v in where.items() if v!='./' and not v.startswith('index')},ensure_ascii=False)+'</script>\n'
        o=f'''<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><title>{e(t)}</title>
<meta name="description" content="{e(desc)}">
<meta name="author" content="Ankit Sihra"><link rel="canonical" href="{u(lang)}"><link rel="alternate" hreflang="en" href="{u('en')}"><link rel="alternate" hreflang="hi" href="{u('hi')}"><link rel="alternate" hreflang="x-default" href="{u('en')}">
<link rel="icon" href="{up}icon.png"><link rel="apple-touch-icon" href="{up}icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Aravalli"><meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{u(lang)}"><meta property="og:locale" content="{'hi_IN' if lang=='hi' else 'en_IN'}"><meta property="og:image" content="{BASE}preview.jpg?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
{ld}<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="{up}style.css?v=8"></head><body>
<a class="skip" href="#main">{skip}</a>
{h}
<main id="main">
<section id="{p if p!='barkhara' else 'case-file'}">{fix(body[p],p)}</section>
</main>
{fix(foot,p)}
{old}{data}<script src="{up}site.js?v=5"></script></body></html>
'''
        open(OUT+d+FILE[p],'w').write(o)
# scripts
j=open(SRC+'site.js').read()
def r(a,b):
    global j
    assert j.count(a)==1,(j.count(a),a[:60]);j=j.replace(a,b)
pm={x:ALL['en'][x] for x in ['garasia','kathodi','origins','bhil','molela','raika','why','meena','wildlife','meo','gujjar']}
r("// Places on the opening map:","// An old link such as #cases, from when this was one long page, opens the new page\nconst was=window.moved&&moved[decodeURIComponent(location.hash.slice(1))];if(was)location.replace(was);\n\n// Places on the opening map:")
r("const map=document.getElementById('map'),card=document.getElementById('card');\n","const at="+json.dumps(pm)+";\nconst map=document.getElementById('map'),card=document.getElementById('card');\nif(map){\n")
r("a.href='#'+p[4]","a.href=at[p[4]]")
r("const ro=new ResizeObserver(draw);ro.observe(svg);","const ro=new ResizeObserver(draw);ro.observe(svg);\n}")
r("document.getElementById('hills').innerHTML=","const hills=document.getElementById('hills');if(hills)hills.innerHTML=")
r("const cmp=document.getElementById('cmp'),","const cmp=document.getElementById('cmp');if(cmp){const ")
r("cmpBox=cmp.querySelector('.cmpbox')","cmpBox=cmp.querySelector('.cmpbox')")
r("if(cmpBox.hasPointerCapture(e.pointerId))dragCmp(e)};","if(cmpBox.hasPointerCapture(e.pointerId))dragCmp(e)}}")
i=j.index('// Sections open one at a time.')
j=j[:i]+'''// The menu starts at the current page; a link to one entry opens that entry
const now=document.querySelector('nav [aria-current]');if(now)now.parentNode.scrollLeft=now.offsetLeft-120;
const go=()=>{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));
 const g=document.getElementById('lang');g.href=g.getAttribute('href').split('#')[0]+(t?location.hash:'');
 if(t&&t.matches('details')){t.open=true;t.scrollIntoView()}};
addEventListener('hashchange',go);go();
}
'''
open(OUT+'site.js','w').write(j)
m=open(SRC+'map.js').read()
def r(a,b):
    global m
    assert m.count(a)==1,(m.count(a),a[:60]);m=m.replace(a,b)
r("const root=document.getElementById('map3d');if(!root)return;","const root=document.getElementById('map3d');if(!root)return;\nconst here=document.currentScript.src; // data files sit beside this script")
r("(await fetch(u).then","(await fetch(new URL(u,here)).then")
a=m.index("const dots=[...document");b=m.index("const b=document.createElement('button')",a)
m=m[:a]+"const dots=JSON.parse(document.getElementById('places').textContent).map(d=>{const kind=d.k,ll=fix[d.id]||[72.71+(d.x-15.3)/15.87,28.38-(d.y-12.7)/18.15];\n "+m[b:]
r("const nm=d.querySelector('h3').textContent;","const nm=d.n;")
r("const s=d.querySelector('small');","")
r("p.textContent=s?s.innerHTML.split('<br>').map(t=>t.replace(/<[^>]+>/g,'')).join(' · '):'';","p.textContent=d.s;")
r("a.href='#'+d.id;","a.href=d.u;")
open(OUT+'map.js','w').write(m)
for f in 'style.css icon.png preview.jpg relief.jpg bk-1.jpg bk-2.jpg bk-2010.jpg bk-now.jpg terrain.bin flow.bin googlec2c0ceeb03f8af72.html'.split():shutil.copy(SRC+f,OUT+f)
open(OUT+'.nojekyll','w').close()
open(OUT+'sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{BASE}{d}{"" if p=="home" else FILE[p]}</loc></url>' for d in('','hi/') for p in PAGES)+'</urlset>\n')
open(OUT+'robots.txt','w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
json.dump(ALL,open('/tmp/claude-0/s/334052414962/scratchpad/where.json','w'))
