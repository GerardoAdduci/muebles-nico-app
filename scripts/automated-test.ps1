$outFile = "./scripts/automated-test-output.txt"
if (Test-Path $outFile) { Remove-Item $outFile }
function Log($s) { $s | Out-File -FilePath $outFile -Append; Write-Output $s }

# Detectar puerto (3000..3010)
$foundPort = $null
for ($p = 3000; $p -le 3010; $p++) {
  try {
    $r = Invoke-WebRequest -Uri "http://localhost:$p/api/products" -Method Get -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    if ($r.StatusCode -eq 200) { $foundPort = $p; break }
  } catch { }
}
if (-not $foundPort) { Log "ERROR: No se encontró servidor Next en puertos 3000-3010"; exit 1 }
Log "Servidor detectado en puerto $foundPort"

# Credenciales admin del seed
$email = 'admin@muebles-nico.com'
$pwd = 'admin123'

# Login
$loginBody = @{ email = $email; password = $pwd } | ConvertTo-Json
try {
  $loginRes = Invoke-RestMethod -Uri "http://localhost:$foundPort/api/auth/login" -Method Post -ContentType 'application/json' -Body $loginBody -ErrorAction Stop
  Log "Login OK. User: $($loginRes.user.email) Role: $($loginRes.user.role)"
} catch {
  Log "ERROR: Login falló: $_"
  exit 1
}
$token = $loginRes.token

# Obtener productos
try {
  $products = Invoke-RestMethod -Uri "http://localhost:$foundPort/api/products" -Method Get -ErrorAction Stop
} catch {
  Log "ERROR: Obtener productos falló: $_"; exit 1
}
if (-not $products -or $products.Count -eq 0) { Log "ERROR: No hay productos"; exit 1 }
$prod = $products[0]
Log "Usando producto: $($prod.id) - $($prod.name)"

# Guardar imágenes antes
$before = $prod.images
Log "Imagenes antes: $before"

# Editar producto SIN enviar images
$editBody = @{ name = ($prod.name + ' [AUTO-EDIT]'); description = $prod.description; price = $prod.price; stock = $prod.stock; category = $prod.category } | ConvertTo-Json
try {
  $editRes = Invoke-RestMethod -Uri "http://localhost:$foundPort/api/products/$($prod.id)" -Method Put -Headers @{ 'x-user-id' = $token } -ContentType 'application/json' -Body $editBody -ErrorAction Stop
  Log "PUT OK"
} catch {
  Log "ERROR: PUT falló: $_"; exit 1
}

# Obtener producto después
try {
  $prod2 = Invoke-RestMethod -Uri "http://localhost:$foundPort/api/products/$($prod.id)" -Method Get -ErrorAction Stop
} catch {
  Log "ERROR: Obtener producto después falló: $_"; exit 1
}
$after = $prod2.images
Log "Imagenes después: $after"
if ($before -eq $after) { Log "IMAGEN: Conservada [OK]" } else { Log "IMAGEN: Cambiada/Perdida [FAIL]" }

# Añadir al carrito
try {
  $cartBody = @{ productId = $prod.id; quantity = 1 } | ConvertTo-Json
  $cartRes = Invoke-RestMethod -Uri "http://localhost:$foundPort/api/cart" -Method Post -Headers @{ 'x-user-id' = $token } -ContentType 'application/json' -Body $cartBody -ErrorAction Stop
  Log "Anadido al carrito: $($cartRes.id)"
} catch {
  Log "ERROR: Añadir al carrito falló: $_"; exit 1
}

# Crear orden
try {
  $orderRes = Invoke-RestMethod -Uri "http://localhost:$foundPort/api/orders" -Method Post -Headers @{ 'x-user-id' = $token } -ErrorAction Stop
  Log "Orden creada: $($orderRes.id)"
} catch {
  Log "ERROR: Crear orden falló: $_"; exit 1
}

Log "PRUEBA AUTOMATICA COMPLETADA"
