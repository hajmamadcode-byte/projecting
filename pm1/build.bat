@echo off
setlocal
cd /d "%~dp0"
where java >nul 2>nul || (echo ERROR: Install JDK 17 or 21 and add its bin to PATH. & exit /b 1)
where mvn >nul 2>nul || (echo ERROR: Install Maven 3.9+ and add its bin to PATH. & exit /b 1)
where jpackage >nul 2>nul || (echo ERROR: jpackage requires a full JDK, not a JRE. & exit /b 1)
call mvn -B clean package
if errorlevel 1 exit /b 1
if not exist target\package-input\lib mkdir target\package-input\lib
copy /Y target\server-builder-1.0.0.jar target\package-input\ >nul
copy /Y target\lib\*.jar target\package-input\lib\ >nul
if /I "%~1"=="image" (
  jpackage --type app-image --name ServerBuilder --app-version 1.0.0 --vendor ServerBuilder --input target\package-input --main-jar server-builder-1.0.0.jar --main-class com.serverbuilder.Launcher --dest target\windows-image --java-options "-Dfile.encoding=UTF-8" --add-modules java.base,java.desktop,java.sql,java.naming,java.management,java.net.http,jdk.unsupported,jdk.crypto.ec,jdk.zipfs
) else (
  jpackage --type exe --name ServerBuilder --app-version 1.0.0 --vendor ServerBuilder --description "Server Builder Desktop" --input target\package-input --main-jar server-builder-1.0.0.jar --main-class com.serverbuilder.Launcher --dest target\installer --java-options "-Dfile.encoding=UTF-8" --add-modules java.base,java.desktop,java.sql,java.naming,java.management,java.net.http,jdk.unsupported,jdk.crypto.ec,jdk.zipfs --win-dir-chooser --win-shortcut --win-menu --win-per-user-install --win-upgrade-uuid 7ae7e02d-ae82-41bb-b278-787eb14a9081
)
if errorlevel 1 (echo Build failed. For EXE installers on JDK 17/21 install WiX Toolset 3.14. & exit /b 1)
echo SUCCESS. See target\installer or target\windows-image.
endlocal
