# Builds the MongoDB Atlas connection string and saves it to backend\.env (ignored by Git).
# Copy the database user's password first (Atlas: Autogenerate Secure Password -> Copy).
$hostName = "cluster0.lzrab29.mongodb.net"
$user = "iwd_app"

$pw = (Get-Clipboard -Raw)
if ($pw) { $pw = $pw.Trim() }
if (-not $pw -or $pw -match "\s") {
  $pw = Read-Host "Paste the password for database user $user"
} else {
  Write-Host "Using the password from the clipboard ($($pw.Length) characters)."
}
$enc = [uri]::EscapeDataString($pw)
$uri = "mongodb+srv://${user}:${enc}@${hostName}/?retryWrites=true&w=majority&appName=Cluster0"

Set-Content -Path "$PSScriptRoot\backend\.env" -Encoding ascii -Value @(
  "MONGO_URI=$uri",
  "DB_NAME=ai_fullstack",
  "FRONTEND_ORIGIN=http://localhost:5173"
)
Set-Clipboard -Value " "      # clear the password from the clipboard
Write-Host "Saved to backend\.env"
