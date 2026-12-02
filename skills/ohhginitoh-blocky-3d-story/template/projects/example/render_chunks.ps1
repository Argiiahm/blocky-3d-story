param(
    [Parameter(Mandatory = $true)][string]$Project,
    [int]$ChunkSize = 250,
    [string]$BrowserExecutable = ""
)
$ErrorActionPreference = "Stop"
$chunksDir = "out\${Project}_chunks"
New-Item -ItemType Directory -Force $chunksDir | Out-Null

$chunksJson = "projects/$Project/final_chunks.json"
$totalFrames = [int](& .\.venv\Scripts\python.exe -c "import json; d=json.load(open('$chunksJson',encoding='utf-8')); print(sum(s['frames'] for s in d['shots']['shots']))")
$numChunks = [math]::Ceiling($totalFrames / $ChunkSize)
$concatLines = @()

for ($i = 0; $i -lt $numChunks; $i++) {
    $start = $i * $ChunkSize
    $end = [math]::Min($totalFrames - 1, ($i + 1) * $ChunkSize - 1)
    $name = "part_{0:D2}.mp4" -f $i
    $outPath = Join-Path $chunksDir $name
    $tmpPath = Join-Path $chunksDir ("tmp_" + $name)
    $concatLines += "file '$name'"

    if ((Test-Path $outPath) -and ((Get-Item $outPath).Length -gt 50000)) {
        Write-Host "SKIP $name ($start-$end) already rendered"
        continue
    }
    Write-Host "=== Rendering $name (frames $start-$end / $($totalFrames - 1)) ==="
    $argsList = @(
        "remotion", "render", "src/index.ts", "Final", $tmpPath,
        "--props=$chunksJson",
        "--frames=$start-$end",
        "--gl=angle", "--crf=16", "--concurrency=1", "--timeout=180000", "--muted"
    )
    if ($BrowserExecutable -ne "") { $argsList += "--browser-executable=$BrowserExecutable" }
    & npx @argsList
    if ($LASTEXITCODE -ne 0) { throw "Chunk $name failed with exit code $LASTEXITCODE" }
    Move-Item -Force $tmpPath $outPath
}

$concatFile = Join-Path (Resolve-Path $chunksDir).Path "concat.txt"
[System.IO.File]::WriteAllLines($concatFile, $concatLines)

$ffmpeg = & .\.venv\Scripts\python.exe -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
Write-Host "=== Stitching & muxing final out/$Project.mp4 ==="
& $ffmpeg -y -f concat -safe 0 -i $concatFile -i "public\audio\$Project.wav" `
    -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "out\$Project.mp4"
if ($LASTEXITCODE -ne 0) { throw "ffmpeg mux failed with exit code $LASTEXITCODE" }
Write-Host "DONE -> out/$Project.mp4"
