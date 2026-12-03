$root = Split-Path $PSScriptRoot -Parent
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:8766/")
$l.Start()
Write-Host "Serving $root on http://localhost:8766/"
$types = @{ ".html"="text/html; charset=utf-8"; ".pdf"="application/pdf"; ".js"="text/javascript"; ".css"="text/css"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".mp3"="audio/mpeg"; ".json"="application/json"; ".webp"="image/webp" }
while ($l.IsListening) {
  $ctx = $l.GetContext()
  $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
  if ($path -eq "" -or $path.EndsWith("/")) { $path = $path + "index.html" }
  $f = Join-Path $root $path
  try {
    if ($ctx.Request.HttpMethod -eq "PUT" -and $path.StartsWith("img/")) {
      $dir = Join-Path $root "img"; if (!(Test-Path $dir)) { New-Item -ItemType Directory $dir | Out-Null }
      $ms = New-Object IO.MemoryStream; $ctx.Request.InputStream.CopyTo($ms)
      [IO.File]::WriteAllBytes((Join-Path $root $path), $ms.ToArray())
    } elseif (Test-Path $f -PathType Leaf) {
      $bytes = [IO.File]::ReadAllBytes($f)
      $ext = [IO.Path]::GetExtension($f).ToLower()
      if ($types.ContainsKey($ext)) { $ctx.Response.ContentType = $types[$ext] }
      $ctx.Response.Headers.Add("Cache-Control","no-store")
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $ctx.Response.StatusCode = 404 }
  } catch {}
  $ctx.Response.Close()
}
