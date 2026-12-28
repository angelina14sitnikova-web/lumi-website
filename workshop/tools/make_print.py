"""Build the 32 original A4 files. Run from repository root with ReportLab and svglib."""
import io,json,math,subprocess
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics import renderPDF
from svglib.svglib import svg2rlg

root=Path(__file__).resolve().parents[2]
js="""import {labels} from './workshop/meta.js';import {art} from './workshop/art/shapes.js';import {coloring} from './workshop/art/collections.js';import {lessons} from './workshop/art/lessons.js';import {mosaics,pixelColors} from './workshop/art/mosaics.js';console.log(JSON.stringify({labels,art,coloring,lessons,mosaics,pixelColors}));"""
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=root))
font=Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
if not font.exists():
    font=Path(subprocess.check_output(['fc-match','-f','%{file}','DejaVu Sans']).decode())
pdfmetrics.registerFont(TTFont('School',str(font)))
W,H=A4
ink=HexColor('#3d3144')
mist=HexColor('#b5abbc')
soft=HexColor('#ededee')
age=['3–4 года','4–5 лет','5–6 лет','6–7 лет']

def text(c,x,y,body,size=13):
    c.setFont('School',size)
    c.setFillColor(ink)
    c.drawString(x,y,body)

def rules(c,texts):
    for i,line in enumerate(texts):text(c,44,H-129-i*19,line,12)

def svgdraw(c,svg,x,y,w,h):
    d=svg2rlg(io.BytesIO(svg.encode()))
    c.saveState();c.translate(x,y);c.scale(w/d.width,h/d.height);renderPDF.draw(d,c,0,0);c.restoreState()

def path_svg(paths):
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">'+''.join(f'<path d="{d}" fill="none" stroke="#413949" stroke-width="1.5" stroke-linecap="round"/>' for d in paths)+'</svg>'

def drawing(items):
    result='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="430" viewBox="0 0 640 430">'
    for item in items:
        result+=f'<g transform="translate({item["x"]},{item["y"]}) rotate({item.get("angle",0)}) scale({item["s"]/100}) translate(-50,-50)">'
        for part in data['art'][item['id']]:
            fill='none' if part.get('c') is None else 'white'
            result+=f'<path d="{part["d"]}" fill="{fill}" stroke="#3b3347" stroke-width="1.8" stroke-linecap="round" transform="rotate({part.get("angle",0)} 50 50)"/>'
        result+='</g>'
    return result+'</svg>'

def icon(c,key,x,y,s):
    svgdraw(c,drawing([dict(id=key,x=320,y=215,s=380)]),x,y,s,s)

def rectangle(c,x,y,w,h,dash=False):
    c.setStrokeColor(mist);c.setLineWidth(1)
    if dash:c.setDash(4,4)
    c.roundRect(x,y,w,h,7,stroke=1,fill=0);c.setDash()

def grid(c,x,y,n,size,pattern=None):
    s=size/n
    for r in range(n):
        for k in range(n):
            if pattern and pattern[r][k]:
                key=pattern[r][k];c.setFillColor(HexColor(data['pixelColors'][key]))
                c.rect(x+k*s,y+(n-r-1)*s,s,s,stroke=0,fill=1)
    c.setStrokeColor(mist);c.setLineWidth(.6)
    for i in range(n+1):
        c.line(x+i*s,y,x+i*s,y+size);c.line(x,y+i*s,x+size,y+i*s)

def line(c,points,dash=False):
    c.setStrokeColor(ink);c.setLineWidth(1.7)
    if dash:c.setDash(4,5)
    route=c.beginPath();route.moveTo(*points[0])
    for point in points[1:]:route.lineTo(*point)
    c.drawPath(route);c.setDash()

def worksheet(c,t,p):
    if t in ['color','animals','fairy','detail']:
        pool={'color':[0,8],'animals':[9,10],'fairy':[19,22],'detail':[25,30]}[t]
        rules(c,['Выбери карандаши, раскрась картинку и придумай название.'])
        svgdraw(c,drawing(data['coloring'][pool[p%2]]),42,220,W-84,400)
        text(c,48,158,'Название картины');line(c,[(48,135),(W-48,135)])
    elif t in ['tracks','wave','graphics','prep']:
        rules(c,['Начни с кружка. Проведи карандаш по каждой дорожке.', 'Нижнюю дорожку можно повторить самостоятельно.'])
        for r in range(5):
            y=605-r*104
            pts=[]
            for j in range(61):
                x=62+j*7.7
                ang=j/60*(4+r)*math.pi
                dy={'tracks':(0 if r%2==0 else 21*j/60),'wave':math.sin(ang)*22,'graphics':(math.sin(ang)*19 if r%2 else (1-abs(j%12-6)/6)*27),'prep':math.sin(ang)*22+math.sin(2*ang)*5}[t]
                pts.append((x,y+dy*((-1)**p)))
            line(c,pts,True);c.setFillColor(ink);c.circle(*pts[0],5,fill=1,stroke=0);c.circle(*pts[-1],5,fill=0,stroke=1)
        rectangle(c,48,65,W-96,76)
    elif t.startswith('dots'):
        rules(c,['Веди линию от цифры к цифре. Раскрась получившийся контур.'])
        outlines=[
         [(0,0),(0,2),(1,3),(2,4),(3,3),(4,2),(4,0),(0,0)],
         [(0,0),(1,1),(0,3),(1,4),(2,3),(3,4),(4,3),(3,1),(4,0),(2,.4),(0,0)],
         [(0,0),(1,2),(0,3),(1,4),(2,3),(3,4),(4,3),(3,2),(4,0),(2,1),(0,0)]
        ]
        for k,offset in enumerate([402,115]):
            pts=outlines[(p+k+(1 if t=='dots-small' else 0))%3]
            for i,(x,y) in enumerate(pts[:-1]):
                px,py=109+x*94,y*52+offset
                c.setFillColor(ink);c.circle(px,py,4,fill=1,stroke=0);text(c,px+9,py+5,str(i+1),11)
            text(c,48,offset-20,'Последнюю точку соедини с первой.',10)
    elif t in ['circles','shapes','pairs']:
        rules(c,[{'circles':'Раскрась кружки по своему правилу.', 'shapes':'Найди одинаковые фигуры, затем обведи и раскрась их.',
                  'pairs':'Соедини одинаковые картинки линией. Раскрась одну пару.'}[t]])
        if t=='pairs':
            keys=['cat','flower','boat','balloon'] if p==0 else ['fox','apple','lumi','owl']
            for row,i in enumerate(range(4)):
                icon(c,keys[i],94,570-row*136,93);icon(c,keys[[2,0,3,1][i]],412,570-row*136,93)
        else:
            for r in range(4):
                for i in range(4):
                    icon(c,'circle' if t=='circles' else ['circle','square','triangle','oval'][(r+i*(1+p))%4],48+i*126,565-r*137,112)
    elif t in ['cut','cutflowers','paper','cards']:
        rules(c,['Укрась детали и собери композицию на нижней половине листа.',
                 'Попроси взрослого помочь с ножницами и клеем.'])
        keys={'cut':['roof','square','window','door'],'cutflowers':['flower','petal','leaf','stem'],
              'paper':['boat','flag','waves','cloud'],'cards':['star','heart','flower','bow']}[t]
        if p:keys=keys[2:]+keys[:2]
        for j,key in enumerate(keys):
            x,y=48+j%2*258,525-j//2*123
            rectangle(c,x,y,239,107,True);icon(c,key,x+53,y+4,130)
        rectangle(c,48,71,W-96,281);text(c,61,321,'Место для композиции',11)
    elif t=='hands':
        rules(c,['Положи руки удобно. Повторяй движения спокойно.',
                 'Сделай паузу, когда захочется. Попробуйте вместе со взрослым.'])
        sequences=[('Открой ладонь','Сложи мягкий кулачок','Медленно открой ладонь'),
                   ('Коснись большим пальцем указательного','Коснись среднего и безымянного','Коснись мизинца и раскрой ладонь')]
        for i,step in enumerate(sequences[p%2]):
            y=529-i*147;rectangle(c,48,y,499,114);text(c,65,y+79,str(i+1)+'. '+step,12)
            c.setStrokeColor(ink);c.ellipse(70,y+16,107,y+65)
            for j in range(4):
                x=73+j*9;dy=0 if p==0 else (i+j)%3*4
                c.line(x,y+47,x-1,y+76-dy)
            line(c,[(72,y+37),(60,y+49),(59,y+60)])
            icon(c,'star',456,y+4,67)
    elif t=='maze':
        rules(c,['Найди путь от кружка к звезде. Не пересекай стенки.',
                 'Пройди каждый лабиринт карандашом.'])
        for k in range(2):
            x,y=84,378-k*275;w,h=427,228
            rectangle(c,x,y,w,h)
            for j in range(1,7):
                xx=x+j*w/7
                if (j+p+k)%2:line(c,[(xx,y),(xx,y+h-62)])
                else:line(c,[(xx,y+62),(xx,y+h)])
            c.setFillColor(ink);c.circle(x+18,y+h-28,6,stroke=0,fill=1)
            icon(c,'star',x+w-44,y+(20 if (p+k)%2 else h-47),38)
    elif t in ['mosaic','grid','pixel']:
        rules(c,['Скопируй рисунок по клеткам. Сверяй каждый ряд.',
                 'Внизу придумай небольшой рисунок на той же сетке.'])
        i={'mosaic':[7,10],'grid':[14,16],'pixel':[18,23]}[t][p%2]
        matrix=data['mosaics'][i];n=len(matrix)
        text(c,60,633,'Образец',12);text(c,323,633,'Твой рисунок',12)
        grid(c,49,385,n,225,matrix);grid(c,320,385,n,225)
        grid(c,187,94,n,223)
    elif t in ['pattern','ornament','sym','half']:
        rules(c,['Посмотри на образец и продолжи ряд.' if t in ['pattern','ornament'] else
                 'Дорисуй правую половину. Линия посередине — ось симметрии.'])
        for r in range(3):
            y=490-r*170;rectangle(c,46,y,W-92,144)
            if t in ['sym','half']:
                line(c,[(W/2,y+9),(W/2,y+135)],True)
                for i,key in enumerate(['flower','leaf','star'] if (p+r)%2 else ['heart','bow','oval']):
                    icon(c,key,49+i*74,y+35+i*8,79)
            else:
                ids=['oval','star','leaf'] if (p+r)%2 else ['circle','triangle','square']
                for i,key in enumerate(ids*2):icon(c,key,49+i*49,y+43,52)
                for i in range(4):c.circle(369+i*37,y+69,3,stroke=1,fill=0)
    elif t=='steps':
        lesson=data['lessons'][[0,6][p%2]]
        rules(c,['Посмотри на рисунок слева, затем повтори его справа.'])
        accumulated=[]
        for i,step in enumerate(s for s in lesson if s['paths']):
            accumulated+=step['paths'];y=568-i*121
            text(c,48,y+101,step['label'],10)
            svgdraw(c,path_svg(accumulated),45,y,109,91)
            rectangle(c,181,y,366,99)
    elif t=='hatch':
        rules(c,['Заполняй фигуры параллельными штрихами.',
                 'В первом ряду — сверху вниз, во втором — слева направо, в третьем — наклонно.'])
        for r in range(3):
            for j in range(3):
                icon(c,['circle','oval','square','triangle'][(j+r+p)%4],49+j*167,488-r*176,158)
            y=623-r*176
            line(c,[(52,y),(52+(0 if r==0 else 20),y+(0 if r==1 else 18))])
    elif t=='dict':
        rules(c,['Начни с точки. Двигайся по линиям сетки по командам.',
                 'После первой фигуры попробуй диктовать взрослому по очереди.'])
        sequences=[('→ 3   ↓ 2   ← 3   ↑ 2', '↑ 3   → 2   ↓ 3   ← 2'),
                   ('→ 4   ↓ 2   ← 2   ↓ 2   ← 2   ↑ 4','↑ 2   → 2   ↑ 2   → 2   ↓ 4   ← 4')]
        for i,commands in enumerate(sequences[p]):
            x,y=188,379-i*284;grid(c,x,y,8,219)
            c.setFillColor(ink);c.circle(x+54.75,y+(164.25 if i==0 else 82.125),4,fill=1,stroke=0)
            text(c,47,y+232,commands,13)
    else:
        rules(c,['Придумай героев и нарисуй сцену.' if p else 'Придумай название и нарисуй обложку.',
                 'Если хочется, попроси взрослого помочь записать текст.'])
        rectangle(c,48,175,W-96,453)
        for i in range(4):line(c,[(49,147-i*22),(W-48,147-i*22)],True)

topics=['color','tracks','dots','circles','cut','shapes','pairs','hands','animals','wave','maze','mosaic','cutflowers','dots-small','pattern','steps',
 'fairy','graphics','half','grid','paper','ornament','hatch','journal','detail','dict','sym','pixel','prep','book','cards','journal']
for n,title in enumerate(data['labels']['print']):
    path=root/'workshop'/'pdf'/f'lumi-{n+1:02}.pdf'
    c=Canvas(str(path),pagesize=A4,pageCompression=1)
    c.setTitle(title);c.setAuthor('Мастерская Луми')
    pages=8 if n in [23,31] else 4 if n==29 else 2
    for p in range(pages):
        icon(c,'lumi',40,H-74,39)
        text(c,86,H-53,'Мастерская Луми · '+age[n//8],11)
        text(c,44,H-91,title,18 if len(title)<38 else 15)
        c.setStrokeColor(mist);c.line(44,H-105,W-44,H-105)
        t=topics[n]
        if t=='journal':
            t=(['fairy','graphics','grid','pattern','half','paper','hatch','book'] if n==23 else
               ['detail','dict','sym','pixel','prep','cards','book','ornament'])[p]
        worksheet(c,t,p if t=='book' else p%2)
        text(c,44,38,'Имя (по желанию) _____________________',10);text(c,W-106,38,f'Лист {p+1} / {pages}',10)
        c.showPage()
    c.save()
