(async ()=>{
  try{
    const res = await fetch('http://localhost:3001/api/products')
    console.log('status', res.status)
    const text = await res.text()
    console.log('body:', text.substring(0,1000))
  }catch(err){
    console.error('fetch error', err)
  }
})()
