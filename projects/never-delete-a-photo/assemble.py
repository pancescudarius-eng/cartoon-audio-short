#!/usr/bin/env python3
"""Combine the 78.32-second captioned picture/music/SFX bed with its matching ElevenLabs narration."""
import argparse, json, pathlib, subprocess
p=argparse.ArgumentParser(); p.add_argument('picture_bed'); p.add_argument('narration'); p.add_argument('output'); a=p.parse_args()
def duration(f):
    return float(json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',f]))['format']['duration'])
if abs(duration(a.picture_bed)-78.32)>0.25: raise SystemExit('Wrong picture/bed version: expected 78.32 seconds')
if abs(duration(a.narration)-78.24)>0.75: raise SystemExit('Wrong narration: expected the Chase ElevenLabs 78.24-second take')
subprocess.run(['ffmpeg','-hide_banner','-y','-i',a.picture_bed,'-i',a.narration,'-filter_complex','[0:a]volume=1[bed];[1:a]aresample=48000,highpass=f=70,acompressor=threshold=0.15:ratio=2:attack=10:release=100,volume=1.15,apad[vo];[bed][vo]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94[out]','-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',a.output],check=True)
print('Final media duration:',duration(a.output))
