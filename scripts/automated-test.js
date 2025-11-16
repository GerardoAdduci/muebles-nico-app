const fs = require('fs')
const ports = Array.from({ length: 11 }, (_, i) => 3000 + i)
; (async () => {
  const out = []
  function log(s) { out.push(String(s)); console.log(s) }

  let foundPort = null
  for (const p of ports) {
    try {
      const r = await fetch(`http://localhost:${p}/api/products`)
      if (r.ok) { foundPort = p; break }
    } catch (e) { }
  }
  if (!foundPort) {
    log('ERROR: No se encontró servidor Next en puertos 3000-3010')
    fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
    process.exit(1)
  }
  log(`Servidor detectado en puerto ${foundPort}`)

  const email = 'admin@muebles-nico.com'
  const pwd = 'admin123'

  // login
  let loginRes
  try {
    const r = await fetch(`http://localhost:${foundPort}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pwd })
    })
    loginRes = await r.json()
    if (!r.ok) throw new Error(JSON.stringify(loginRes))
    log(`Login OK. User: ${loginRes.user.email} Role: ${loginRes.user.role}`)
  } catch (e) {
    log('ERROR: Login falló: ' + e)
    fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
    process.exit(1)
  }
  const token = loginRes.token

  // products
  const productsRes = await (await fetch(`http://localhost:${foundPort}/api/products`)).json()
  if (!productsRes || productsRes.length === 0) {
    log('ERROR: No hay productos')
    fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
    process.exit(1)
  }
  const prod = productsRes[0]
  log(`Usando producto: ${prod.id} - ${prod.name}`)
  const before = prod.images
  log(`Imagenes antes: ${before}`)

  // editar sin images
  try {
    const editBody = { name: prod.name + ' [AUTO-EDIT]', description: prod.description, price: prod.price, stock: prod.stock, category: prod.category }
    const r = await fetch(`http://localhost:${foundPort}/api/products/${prod.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-user-id': token }, body: JSON.stringify(editBody) })
    const editRes = await r.json()
    if (!r.ok) throw new Error(JSON.stringify(editRes))
    log('PUT OK')
  } catch (e) {
    log('ERROR: PUT falló: ' + e)
    fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
    process.exit(1)
  }

  const prod2 = await (await fetch(`http://localhost:${foundPort}/api/products/${prod.id}`)).json()
  const after = prod2.images
  log(`Imagenes despues: ${after}`)
  log(before === after ? 'IMAGEN: Conservada ✓' : 'IMAGEN: Cambiada/Perdida ✗')

  // añadir al carrito
  try {
    const r = await fetch(`http://localhost:${foundPort}/api/cart`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-id': token }, body: JSON.stringify({ productId: prod.id, quantity: 1 }) })
    const cartRes = await r.json()
    if (!r.ok) throw new Error(JSON.stringify(cartRes))
    log('Añadido al carrito: ' + cartRes.id)
  } catch (e) {
    log('ERROR: Añadir al carrito falló: ' + e)
    fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
    process.exit(1)
  }

  // crear orden
  try {
    const r = await fetch(`http://localhost:${foundPort}/api/orders`, { method: 'POST', headers: { 'x-user-id': token } })
    const orderRes = await r.json()
    if (!r.ok) throw new Error(JSON.stringify(orderRes))
    log('Orden creada: ' + orderRes.id)
  } catch (e) {
    log('ERROR: Crear orden falló: ' + e)
    fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
    process.exit(1)
  }

  log('PRUEBA AUTOMÁTICA COMPLETADA')
  fs.writeFileSync('./automated-test-output.json', JSON.stringify(out, null, 2))
})()
