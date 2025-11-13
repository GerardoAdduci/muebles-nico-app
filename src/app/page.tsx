import ProductList from '@/components/ProductList'

export default function HomePage() {
  return (
    <div>
      <section style={{ textAlign: 'center', marginBottom: '3rem', padding: '3rem 0', backgroundColor: '#ecf0f1', borderRadius: '8px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#2c3e50' }}>
          Bienvenido a Muebles Nico
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#555', marginBottom: '1.5rem' }}>
          El mejor lugar para encontrar los muebles para tu hogar
        </p>
        <p style={{ fontSize: '0.95rem', color: '#666' }}>
          Tenemos una amplia variedad de muebles de calidad a precios competitivos
        </p>
      </section>

      <section>
        <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Nuestros Productos</h2>
        <ProductList />
      </section>
    </div>
  );
}
