"""Extract and normalize four original 4 × 2 coloring-page illustration sheets."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

def separator(counts, fraction, radius):
    nominal = len(counts)*fraction
    return min(range(max(1, int(nominal-radius)), min(len(counts)-1, int(nominal+radius))),
               key=lambda i: (float(np.mean(counts[max(0,i-2):i+3])) + abs(i-nominal)*.055))

def normalized(image):
    mask = np.array(image) < 169
    tags, _ = ndimage.label(mask)
    sizes = np.bincount(tags.ravel())
    mask &= sizes[tags] >= 17
    # Close single-pixel seams before reducing line art to the interactive surface.
    mask = ndimage.binary_closing(np.pad(mask, 3),iterations=2)[3:-3,3:-3] | mask
    ys,xs = np.nonzero(mask)
    assert len(xs)>2000,'Unexpectedly empty drawing'
    tight = mask[ys.min():ys.max()+1, xs.min():xs.max()+1]
    drawing = Image.fromarray(np.uint8(~tight)*255, 'L')
    drawing = ImageOps.contain(drawing,(1110,760),Image.Resampling.LANCZOS)
    page = Image.new('L',(1280,860),255)
    page.paste(drawing,((1280-drawing.width)//2,(860-drawing.height)//2))
    return page

def audit(page):
    frame=np.array(page.resize((640,430),Image.Resampling.LANCZOS))
    tags, _=ndimage.label(frame>226)
    sizes=np.bincount(tags.ravel())
    outside=tags[0,0]
    areas=[(n,i) for i,n in enumerate(sizes) if i not in (0,outside) and n>=180]
    areas.sort(reverse=True)
    assert len(areas)>=2, 'Too few enclosed coloring regions'
    mask=tags==areas[0][1]
    y,x=np.unravel_index(ndimage.distance_transform_edt(mask).argmax(),mask.shape)
    return int(x),int(y),len(areas),int(areas[0][0])

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--start',type=int,default=0,help='Zero-based age group of the first sheet')
    parser.add_argument('sheets',nargs='+',type=Path)
    args=parser.parse_args()
    output=Path(__file__).resolve().parents[1]/'art'/'coloring'
    output.mkdir(exist_ok=True)
    for sheet_id, source in enumerate(args.sheets,args.start):
        with Image.open(source) as image:
            gray=ImageOps.grayscale(image.convert('RGB'))
        w,h=gray.size
        raw=np.array(gray)
        y=separator((raw<169).sum(axis=1),.5,h*.085)
        for r,(top,bottom) in enumerate([(0,y),(y,h)]):
            counts=(raw[top:bottom]<169).sum(axis=0)
            x=[0,*[separator(counts,offset,w*.045) for offset in [.25,.5,.75]],w]
            for c,(left,right) in enumerate(zip(x,x[1:])):
                panel=gray.crop((left,top,right,bottom))
                if sheet_id==3 and r==1 and c in (1,2):
                    # The dragon's low wing and the mandala lie side by side
                    # diagonally. Keep their entire connected strokes.
                    stripe=raw[top:bottom,x[1]:x[3]]
                    labels,n=ndimage.label(stripe<169,np.ones((3,3)))
                    centers=ndimage.center_of_mass(stripe<169,labels,range(1,n+1))
                    bound=x[2]-x[1]
                    selected=[j for j,(_,center) in enumerate(centers,1) if (center<bound)==(c==1)]
                    panel=Image.fromarray(np.where(np.isin(labels,selected),stripe,255).astype('uint8'))
                picture=normalized(panel)
                num=sheet_id*8+r*4+c+1
                print(num,audit(picture),flush=True)
                picture.point([round(i/17)*17 for i in range(256)]).quantize(colors=16).save(
                    output/f'lumi-{num:02}.png',optimize=True)

if __name__=='__main__':main()
