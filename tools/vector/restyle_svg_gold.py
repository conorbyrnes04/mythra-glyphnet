#!/usr/bin/env python3
import argparse, re
p=argparse.ArgumentParser(); p.add_argument("inp"); p.add_argument("out")
p.add_argument("--width",type=float,default=2.5); p.add_argument("--gradient",action="store_true")
a=p.parse_args(); s=open(a.inp,"r",encoding="utf-8").read()
if a.gradient:
  if "<defs>" not in s:
    s=s.replace("<svg ","<svg ",1).replace(">","><defs><linearGradient id=\"gold\"><stop offset=\"0\" stop-color=\"#D8B45A\"/><stop offset=\"1\" stop-color=\"#B8892E\"/></linearGradient></defs>",1)
  stroke='stroke="url(#gold)"'
else: stroke='stroke="#C8A24A"'
s=re.sub(r'fill="[^"]*"', f'fill="none" {stroke} stroke-width="{a.width}" stroke-linecap="round" stroke-linejoin="round"', s)
if "viewBox" not in s: s=s.replace("<svg ","<svg viewBox=\"0 0 2048 2048\" ",1)
open(a.out,"w",encoding="utf-8").write(s); print("✓ wrote",a.out) 