#ifndef Version
#define Version "0.1.0-atelier.25"
#endif
[Setup]
AppId=Trucabule.Chrime
AppName=Chrime
AppVersion={#Version}
DefaultDirName={localappdata}\Programs\Trucabule\Chrime
DefaultGroupName=Chrime
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist\chr016-package
DisableWelcomePage=no
WizardImageFile=panneau.png
WizardSmallImageFile=entete.png
SetupIconFile=..\demo-v4\chrime.ico
OutputBaseFilename=Chrime-Setup
Compression=lzma2/fast
SolidCompression=yes
DisableProgramGroupPage=yes
UninstallDisplayIcon={app}\Chrime.Atelier.exe
[Languages]
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"
[Files]
Source: "..\dist\chr016-app\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
Source: "webview.ps1"; Flags: dontcopy
[Icons]
Name: "{group}\Chrime"; Filename: "{app}\Chrime.Atelier.exe"; IconFilename: "{app}\Chrime.Atelier.exe"; IconIndex: 0
Name: "{group}\Sources et licences"; Filename: "{app}\Sources-et-licences.txt"
[Code]
function PrepareToInstall(var NeedsRestart: Boolean): String;
var Code: Integer;
begin
  ExtractTemporaryFile('webview.ps1');
  if not Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'),
    '-NoProfile -NonInteractive -ExecutionPolicy RemoteSigned -File "' + ExpandConstant('{tmp}\webview.ps1') + '"',
    '', SW_HIDE, ewWaitUntilTerminated, Code) or (Code <> 0) then
    Result := 'Impossible de préparer WebView2 Evergreen. Vérifiez la connexion Microsoft et les autorisations, puis relancez le Setup.';
end;
