$ErrorActionPreference='Stop'
function Test-Evergreen {
    $client='Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
    foreach($key in @("HKLM:\SOFTWARE\WOW6432Node\$client","HKCU:\SOFTWARE\$client")){
        $version=(Get-ItemProperty -LiteralPath $key -Name pv -ErrorAction SilentlyContinue).pv
        if($version -and ([version]$version -gt [version]'0.0.0.0')){return $true}
    }
    return $false
}
if(Test-Evergreen){exit 0}
$file=Join-Path $PSScriptRoot 'MicrosoftEdgeWebview2Setup.exe'
Invoke-WebRequest -UseBasicParsing 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $file
$signature=Get-AuthenticodeSignature -LiteralPath $file
if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch '(?:^|, )O=Microsoft Corporation(?:,|$)'){throw 'Signature Microsoft invalide'}
$process=Start-Process -FilePath $file -ArgumentList '/silent','/install' -Wait -PassThru
if($process.ExitCode -ne 0 -or !(Test-Evergreen)){throw 'Échec de WebView2 Evergreen'}
