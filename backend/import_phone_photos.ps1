$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$projectRoot = Split-Path -Parent $PSScriptRoot
$sourceRoot = 'C:\Users\User\Downloads\мобила'
$groups = @(
    @{ Article = 'DEMO-PHONE-03'; Folder = '3. Xiaomi 15T Pro 12512GB Gray' },
    @{ Article = 'DEMO-PHONE-05'; Folder = '4. Google Pixel 10 Pro 16256GB Obsidian' },
    @{ Article = 'DEMO-PHONE-13'; Folder = '4. POCO X7 Pro 8256GB Yellow' },
    @{ Article = 'DEMO-PHONE-15'; Folder = '5. Samsung Galaxy A16 4128GB Light Green' },
    @{ Article = 'DEMO-PHONE-08'; Folder = '7. Xiaomi Redmi Note 14 Pro 8256GB Midnight Black' }
)

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq 'image/jpeg' } |
    Select-Object -First 1
$encoderParameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
$encoderParameters.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new(
    [System.Drawing.Imaging.Encoder]::Quality,
    [long] 88
)

$total = 0
foreach ($group in $groups) {
    $sourceDir = Join-Path $sourceRoot $group.Folder
    if (-not (Test-Path -LiteralPath $sourceDir -PathType Container)) {
        throw "Не знайдена папка з фото: $sourceDir"
    }

    $sourceFiles = Get-ChildItem -LiteralPath $sourceDir -File -Filter '*.PNG' |
        Sort-Object { [int]($_.BaseName -replace '\D', '') }
    if ($sourceFiles.Count -ne 3) {
        throw "Для $($group.Article) очікували 3 PNG, знайдено: $($sourceFiles.Count)"
    }

    $targetDir = Join-Path $projectRoot "public\img\phones\$($group.Article)"
    New-Item -ItemType Directory -Path $targetDir -Force | Out-Null

    for ($index = 0; $index -lt $sourceFiles.Count; $index++) {
        $source = [System.Drawing.Image]::FromFile($sourceFiles[$index].FullName)
        $canvas = [System.Drawing.Bitmap]::new(
            900,
            900,
            [System.Drawing.Imaging.PixelFormat]::Format24bppRgb
        )
        $graphics = [System.Drawing.Graphics]::FromImage($canvas)
        try {
            $graphics.Clear([System.Drawing.Color]::White)
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

            $scale = [Math]::Min(1.0, [Math]::Min(840.0 / $source.Width, 840.0 / $source.Height))
            $width = [int][Math]::Round($source.Width * $scale)
            $height = [int][Math]::Round($source.Height * $scale)
            $left = [int](($canvas.Width - $width) / 2)
            $top = [int](($canvas.Height - $height) / 2)
            $graphics.DrawImage($source, $left, $top, $width, $height)

            $target = Join-Path $targetDir ('{0:D2}.jpg' -f ($index + 1))
            $canvas.Save($target, $jpegCodec, $encoderParameters)
            $total++
        }
        finally {
            $graphics.Dispose()
            $canvas.Dispose()
            $source.Dispose()
        }
    }
}

$encoderParameters.Dispose()
Write-Output "Підготовлено фото: $total"
