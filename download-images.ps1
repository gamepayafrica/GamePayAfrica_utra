
$images = @{
  "hero.jpg" = "https://source.unsplash.com/1600x900/?africa,city,neon,landscape";
  "hero-night.jpg" = "https://source.unsplash.com/1600x900/?africa,night,neon,city";
  "lion.jpg" = "https://source.unsplash.com/1600x900/?lion,africa";
  "baobab.jpg" = "https://source.unsplash.com/1600x900/?baobab,tree,africa";
  "savanna.jpg" = "https://source.unsplash.com/1600x900/?savanna,africa";
  "afri-street.jpg" = "https://source.unsplash.com/1600x900/?african,street,city";
  "gamer.jpg" = "https://source.unsplash.com/1200x800/?gamer,africa";
  "ps-pack.jpg" = "https://source.unsplash.com/800x500/?playstation,game";
  "steam-pack.jpg" = "https://source.unsplash.com/800x500/?steam,game";
  "african-market.jpg" = "https://source.unsplash.com/1200x800/?african,market"
}
$assets = Join-Path $PSScriptRoot "assets"
if (!(Test-Path $assets)) { New-Item -ItemType Directory -Path $assets | Out-Null }
foreach ($k in $images.Keys) {
  $url = $images[$k]
  $out = Join-Path $assets $k
  Write-Host "Downloading $k from $url ..."
  try {
    Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing -ErrorAction Stop
    Write-Host "Saved $out"
  } catch {
    Write-Host "Failed to download $k : $_"
  }
}
Write-Host "Done. Start the server with `npm install` then `npm start`."
