#!/usr/bin/env bash
set -e
mkdir -p assets
declare -A images=(
  ["hero.jpg"]="https://source.unsplash.com/1600x900/?africa,city,neon,landscape"
  ["hero-night.jpg"]="https://source.unsplash.com/1600x900/?africa,night,neon,city"
  ["lion.jpg"]="https://source.unsplash.com/1600x900/?lion,africa"
  ["baobab.jpg"]="https://source.unsplash.com/1600x900/?baobab,tree,africa"
  ["savanna.jpg"]="https://source.unsplash.com/1600x900/?savanna,africa"
  ["afri-street.jpg"]="https://source.unsplash.com/1600x900/?african,street,city"
  ["gamer.jpg"]="https://source.unsplash.com/1200x800/?gamer,africa"
  ["ps-pack.jpg"]="https://source.unsplash.com/800x500/?playstation,game"
  ["steam-pack.jpg"]="https://source.unsplash.com/800x500/?steam,game"
  ["african-market.jpg"]="https://source.unsplash.com/1200x800/?african,market"
)
for key in "${!images[@]}"; do
  url=${images[$key]}
  echo "Downloading $key from $url ..."
  curl -L "$url" -o "assets/$key"
done
echo "Done. Start the server with: npm install && npm start"
