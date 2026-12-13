$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Write-Host "Using Java: $(& java -version 2>&1 | Select-Object -First 1)"
.\mvnw spring-boot:run
