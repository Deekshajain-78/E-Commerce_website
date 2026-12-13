@echo off
SET JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot
SET PATH=%JAVA_HOME%\bin;%PATH%
echo Starting Spring Boot backend...
echo Java version:
java -version
echo.
mvn spring-boot:run
pause
