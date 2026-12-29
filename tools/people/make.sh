# bash make.sh  (needs the MakeHuman CC0 data of the npm package ara3d-data 1.4.0 and meshoptimizer 1.3.0; see mh.py)
set -e; D=$(dirname "$0"); O=/tmp/ppl; mkdir -p $O; python3 -I "$D/build.py" $O; node "$D/simplify.mjs" $O /tmp/mh/mo/package/meshopt_simplifier.js ~/brts/assets/people/people.json
python3 -c "
from PIL import Image
im=Image.open('$O/people.png');o='$HOME/brts/assets/people/'
im.convert('RGB').save(o+'people.jpg',quality=86,subsampling=1,optimize=True);im.getchannel('A').resize((1024,1024),Image.BOX).save(o+'people-a.jpg',quality=80,optimize=True)"
