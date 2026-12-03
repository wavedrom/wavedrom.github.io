#!/bin/bash
set -e

npm run build

mkdir -p src
rm -rf src/*

mkdir -p src/images src/skins src/assets/css src/assets/js src/assets/fonts

cp index.html src/
cp editor.html src/
cp tutorial.html src/
cp tutorial-reg.html src/
cp tutorial2.html src/
cp ecosystem.html src/
cp WaveDromEditor/package.json src/
cp wavedrom.min.js src/

cp images/favicon.ico src/images/
cp images/favicon.svg src/images/
cp images/logo.svg src/images/
cp images/wave-yinyang.svg src/images/
cp images/logo.png src/images/
cp skins/*.js src/skins/
cp assets/css/* src/assets/css/
cp assets/js/* src/assets/js/
cp assets/fonts/* src/assets/fonts/

if [ "$1" = "--stage-only" ]; then
  echo "NW.js staging complete in src/"
  exit 0
fi

curl https://raw.githubusercontent.com/drom/simple-nwjs-app/master/build.sh -o build.sh

bash build.sh --name wavedrom-editor --nwversion v0.121.0 --version v3.11.0
