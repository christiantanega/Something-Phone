import numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=3
W,H=550*S,1040*S
y,x=np.mgrid[:H,:W].astype('f')/S
x-=55
y-=16
def ramp(t,*points):
    return np.interp(t,*zip(*points)).astype('f')
def bell(t,w):
    return np.exp(-(t/w)**2)
def box(l,t,r,b,a):
    u,v=abs(x-(l+r)/2)-(r-l)/2+a,abs(y-(t+b)/2)-(b-t)/2+a
    return np.hypot(u.clip(0),v.clip(0))+np.minimum(np.maximum(u,v),0)-a
def over(base,value,mask):
    base[mask]=value[mask] if isinstance(value,np.ndarray) else value
d=box(0,0,480,980,64)
rail=box(-37,14,443,994,64)
edge=np.minimum(rail,d)
for i in range(1,8):
    edge=np.minimum(edge,box(-37*i/8,14*i/8,480-37*i/8,980+14*i/8,64))
metal=.27+.6*bell(y-85,105)+.45*bell(y-715,130)+.82*bell(y-41,11)-.32*bell(y-21,10)
metal+=.36*bell(edge+2,1.2)-.2*bell(edge+4,1.3)-.32*bell(d-3,1)
metal*=1-.8*bell(y-127,3)**4-.8*bell(y-852,3)**4
for Y in (229,310,518):
    key=box(-31,Y,-14,Y+66,8)
    metal*=1-.95*bell(key,4)
    over(metal,.21+.55*bell(x+20,6)+.6*bell(key+1,1.2)-.18*bell(y-Y-60,4),key<0)
light=.32+.64*bell(x+1,250)*bell(y-140,450)+.47*bell(x-417,185)*bell(y,300)+.35*bell(y-870,260)
face=light+.28*bell(x+y*.38-232,165)
face+=.65*bell(d+1,1.1)-.55*bell(d+6,1.1)+.34*bell(d+8,1.3)-.14*bell(d+11,2)
face-=.3*bell(x-45,4)*(y<7)
face-=.42*bell(x-393,3)*(y<7)
coil=np.hypot(x-240,y-503)
ang=np.arctan2(y-503,x-240)
face+=light*(-.26*bell(coil-171,2)+.22*bell(coil-168,1.5)-.2*bell(coil-156,6))
face+=light*((coil<152)&(coil>86))*(.13*np.sin(coil*3.6)-.14+.13*np.cos(ang*4))
face+=light*(-.34*bell(coil-84,2)+.16*bell(coil-81,2))
panel=box(26,26,191,342,82)
face+=light*(-.35*bell(panel,2)+.24*bell(panel-3,1.5)-.13*bell(panel+8,8))
for path in [box(210,30,449,294,38),box(30,711,448,950,42)]:
    face+=light*(-.28*bell(path,1.25)+.15*bell(path+2,1))
face+=((x>315)&(x<420)&(y>61)&(y<148))*.095*np.sin(x*2)
for cy in (110,258):
    R=np.hypot(x-103,y-cy-5)
    face*=1-.93*bell((R-69).clip(0),13)
    r=np.hypot(x-108,y-cy)
    over(face,.19+.95*bell(x-78,32)+.28*bell(x-168,12)+.32*bell(r-71,1),r<72)
    r=np.hypot(x-118,y-cy+5)
    over(face,.9+.57*np.cos(np.arctan2(y-cy,x-118)*2)+.28*bell(r-71,1),r<72)
over(metal,face,d<=0)
noise=np.random.default_rng(5).normal(0,.036,(H,W)).astype('f')
metal+=noise*metal.clip(.3,1.3)
rgb=np.stack([ramp(metal,(0,3),(.28,104),(.58,209),(.85,250),(1,255)),ramp(metal,(0,1),(.28,23),(.58,51),(1,91),(1.35,138),(1.8,240)),ramp(metal,(0,1),(.58,3),(1,9),(1.35,55),(1.8,210))],2)
def paint(mask,luma,tint=(1,1,1)):
    rgb[mask]=luma[mask,None]*np.array(tint)
for cy in (105,253):
    X,Y=x-118,y-cy
    r=np.hypot(X,Y)
    a=np.arctan2(Y,X)
    shine=(.45+.37*np.cos(a*2+1)+.17*np.sin(a*6))
    l=ramp(r,(0,5),(14,1),(16,30),(18,4),(22,12),(24,1),(27,18),(29,2),(35,4),(41,15),(42,1),(43,26),(44,4),(55,5),(56,37),(57,2),(60,11),(62,4),(63,180),(64,28),(66,45),(67,209),(68,15),(69,4))
    l*=.21+shine
    l+=(r<62)*(42*bell(X+Y+50,24)+10*bell(X-38,21)+noise*12)
    paint(r<69,l,(.96,.98,1.04))
    glass=bell(X+8,8)*bell(Y+11,4)*129+bell(X-10,7)*bell(Y-12,6)*88+bell(X+4,2)*bell(Y+9,1.3)*110
    paint(r<29,l+glass,(.54,.72,1.1))
for cx,cy in ((48,47),(431,48),(431,276),(49,399),(47,927),(429,927)):
    r=np.hypot(x-cx,y-cy)
    a=np.arctan2(y-cy,x-cx)
    paint(r<7,((98+68*np.sin(a*2)+noise*240)*(r<5.7)+5)*(r>2.5+.55*np.cos(a*6)))
for cx,cy,size in ((251,90,19),(251,142,5)):
    r=np.hypot(x-cx,y-cy)
    paint(r<size,ramp(r/size,(0,253),(0.7,211),(.8,254),(.85,48),(.93,14),(1,223))*(1 if size>10 else .12)+noise*270,(1,.97,.88))
img=Image.fromarray(rgb.clip(0,255).astype('uint8'))
img.putalpha(Image.fromarray(((edge<=0)*255).astype('uint8')))
img.save('assets/titanium.webp',quality=94)
