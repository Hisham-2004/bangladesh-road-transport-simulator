import sys,gzip,struct,json
for f in sys.argv[1:]:
    d=open(f,'rb').read()
    if d[:2]==b'\x1f\x8b': d=gzip.decompress(d)
    print(f.split('/')[-1],len(d),d[:16])
    n=struct.unpack('<I',d[:4])[0]
    for off in (0,4,8):
        n=struct.unpack('<I',d[off:off+4])[0]
        if 10<n<200000 and d[off+4:off+5]==b'{':
            h=d[off+4:off+4+n]; print(off,n,h[:2500].decode('utf8','replace'))
