#!/usr/bin/env python3
# Isolated QA transport. Captures synthetic messages locally; never sends mail.
import sys,time,os
from pathlib import Path
p=(Path(__file__).resolve().parents[1]/'qa/mail-capture')/('message-'+str(time.time_ns())+'.eml')
data=sys.stdin.buffer.read(200001)
if len(data)>200000:raise SystemExit(1)
fd=os.open(p,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
with os.fdopen(fd,'wb')as f:f.write(data)
