#!/usr/bin/env python3
"""Cuts the owner's Alpha Multi logo out of its dark rectangle: assets/alpha-logo-full.png -> assets/alpha-logo-cut.png (RGBA, tight crop)."""
import numpy as np, cv2
from PIL import Image
import scipy.ndimage as nd
src=Image.open('assets/alpha-logo-full.png').convert('RGB');a=np.array(src);H,W=a.shape[:2]
mx=a.max(2).astype(int);mn=a.min(2).astype(int)
# 1. emblem silhouette = convex hull of the silver metal (bright, low saturation) plus the gold crowns
silver=(mx>120)&((mx-mn)<70)
gold=(a[...,0]>170)&(a[...,1]>120)&(a[...,2]<110)
core=silver|gold
core=nd.binary_opening(core,iterations=1)
lab,n=nd.label(core);sizes=nd.sum(core,lab,range(1,n+1));keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>400])
pts=np.column_stack(np.nonzero(keep))[:,::-1].astype(np.int32)
hull=cv2.convexHull(pts);m=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(m,hull,255)
m=cv2.dilate(m,np.ones((15,15),np.uint8))
# 2. alpha = luminance key (black fades to transparent, glow fades naturally) forced solid inside the emblem so dark fur and the black plate stay opaque
lum=mx/255.0
key=np.clip((lum-0.09)/0.33,0,1)
inner=cv2.erode(m,np.ones((61,61),np.uint8)).astype(np.float32)/255
inner=cv2.GaussianBlur(inner,(0,0),22)
al=np.maximum(key,inner)
al=cv2.GaussianBlur(al.astype(np.float32),(0,0),1.0)
out=np.dstack([a,(np.clip(al,0,1)*255).astype(np.uint8)])
ys,xs=np.nonzero(al>.04);pad=6
out=out[max(ys.min()-pad,0):ys.max()+pad,max(xs.min()-pad,0):xs.max()+pad]
Image.fromarray(out,'RGBA').save('assets/alpha-logo-cut.png');print(out.shape)
