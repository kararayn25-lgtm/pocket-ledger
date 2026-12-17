#!/usr/bin/env python3
"""Builds the single-file app from src/ (order in src/ORDER). Usage: python3 build.py [out.html]
The output works offline as one file: the same file is the website, the Android and the iPhone app."""
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(D,'index.html')
parts=[l.strip() for l in open(os.path.join(D,'src','ORDER')) if l.strip()]
html=''.join(open(os.path.join(D,'src',p),encoding='utf-8').read() for p in parts)
html=html[:-1] if html.endswith('\n') else html
open(out,'w',encoding='utf-8').write(html)
print('built',out,len(html.encode()),'bytes')
