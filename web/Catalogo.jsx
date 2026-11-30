import { useEffect, useMemo, useState } from 'react';
import './Catalogo.css';

export default function Catalogo() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const query = category
      ? `?categoria=${encodeURIComponent(category)}`
      : '';

    setLoading(true);
    setError('');
    fetch(`/products${query}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('La API respondió con un error.');
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('La respuesta de productos no tiene un formato válido.');
        }
        setProducts(data);
        if (!category) {
          setCategories([...new Set(data.map((product) => product.categoria))]);
        }
        setError('');
        setLoading(false);
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setError(
            'No se pudieron cargar los productos. Verifica que la API esté disponible e inténtalo de nuevo.',
          );
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [category, retryCount]);

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return products.filter((product) =>
      product.nombre.toLocaleLowerCase().includes(normalizedSearch),
    );
  }, [products, search]);

  function handleFilter(event) {
    event.preventDefault();
    setCategory(selectedCategory);
  }

  return (
    <>
      <header className="catalog-header">
        <a className="catalog-brand" href="#catalogo">
          <span className="brand-cross" aria-hidden="true" />
          <span>Farmacia Demo</span>
        </a>
        <nav className="catalog-nav" aria-label="Navegación principal">
          <a href="#catalogo">Catálogo</a>
          <span>Promociones</span>
          <span>Sucursales</span>
        </nav>
      </header>

      <main className="catalog-page" id="catalogo">
        <h1>Catálogo de productos</h1>

        <form className="catalog-filters" onSubmit={handleFilter}>
          <div className="search-field">
            <label className="visually-hidden" htmlFor="product-search">
              Buscar producto por nombre
            </label>
            <input
              id="product-search"
              type="search"
              placeholder="Buscar producto..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="category-field">
            <label className="visually-hidden" htmlFor="product-category">
              Filtrar por categoría
            </label>
            <select
              id="product-category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button className="filter-button" type="submit">
            Filtrar
          </button>
        </form>

        {error && (
          <div className="catalog-error" role="alert">
            <p>{error}</p>
            <button
              className="retry-button"
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Reintentar
            </button>
          </div>
        )}

        {!error && loading && (
          <p className="catalog-message">Cargando productos...</p>
        )}

        {!error && !loading && visibleProducts.length > 0 ? (
          <section className="product-grid" aria-label="Productos">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id || product.nombre}>
                <div className="product-photo" aria-hidden="true">
                  foto
                </div>
                <h2>{product.nombre}</h2>
                <span className="product-category">{product.categoria}</span>
                {product.requiere_receta && (
                  <span className="prescription-label">Requiere receta</span>
                )}
                <div className="product-card-footer">
                  <p className="product-price">
                    ${Number(product.precio).toFixed(2)}
                  </p>
                  <button
                    className="add-button"
                    type="button"
                    aria-label={`Agregar ${product.nombre}`}
                  >
                    Agregar
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          !error &&
          !loading && (
            <p className="catalog-message">No se encontraron productos.</p>
          )
        )}
      </main>
    </>
  );
}
