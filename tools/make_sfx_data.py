#!/usr/bin/env python3
"""Writes src/sfx-data.js from assets/blaze/sfx/*.wav (owner's Blaze Carter audio). Generated file: do not edit."""
import base64
d='assets/blaze/sfx/'
n={'idle':'sfx_engine_idle_loop.wav','approach':'sfx_engine_approach.wav','stop':'sfx_bike_stop.wav'}
open('src/sfx-data.js','w').write('const AM_BIKE_SFX={'+','.join(f"{k}:'{base64.b64encode(open(d+v,'rb').read()).decode()}'" for k,v in n.items())+'};\n')
