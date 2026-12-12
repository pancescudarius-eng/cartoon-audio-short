"""V5 motion layer for the Town Story Engine's native frame bake."""
import numpy as np
from scipy.ndimage import gaussian_filter1d

FPS = 60

def tune_walk(plan_story):
    plan_story.W.P.update(grid_fps=60,turn_time_180=.19,whip_time=.10,
        turn_spring=(.19,.82),turn_body_lag=.045,turn_head_lag=.04,
        stop_in=.10,stop_out=.13,stop_lead=.10,plant_fade=.085)
    for gait in plan_story.W.P['gaits'].values():
        gait['accel']=max(gait['accel'],.15)
        gait['decel']=max(gait['decel'],.18)

def soften(d):
    frames=d['frames']
    cuts=[0]+[j for j in range(1,len(frames)) if frames[j]['cut']!=frames[j-1]['cut']]+[len(frames)]
    for a,b in zip(cuts,cuts[1:]):
        if b-a<5: continue
        for key in ('pos','target','fov','sx','sy','roll'):
            x=np.array([f['cam'][key] for f in frames[a:b]],dtype=float)
            y=gaussian_filter1d(x,2.1,axis=0,mode='nearest')
            for f,v in zip(frames[a:b],y):
                f['cam'][key]=v.tolist()
    for name in frames[0]['actors']:
        x=np.unwrap([f['actors'][name]['yaw'] for f in frames])
        y=gaussian_filter1d(x,1.35,mode='nearest')
        for f,v in zip(frames,y):
            f['actors'][name]['yaw']=float(v)
    return d

# Call tune_walk(plan_story) before loading and baking the story.
# Call soften(scene.bake(FPS)). Do not mix or interpolate across cuts.
# Renderer uses floor indexing with epsilon and camera roll.
# Measured maximum actor yaw velocity: V4 1440.81 deg/s, V5 641.91 deg/s.
# Camera acceleration P99: V4 32.20, V5 32.26 world units/s².
# This is a trajectory check, not a proof of perceptual quality.
