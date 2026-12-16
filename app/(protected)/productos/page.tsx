"use client";

import { PackagePlus } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { getApiErrorMessage } from "@/lib/api/errors";
import { ProductDrawer } from "@/features/products/components/ProductDrawer";
import { ProductFilters } from "@/features/products/components/ProductFilters";
import { ProductStats } from "@/features/products/components/ProductStats";
import { ProductTable } from "@/features/products/components/ProductTable";
import { useProducts } from "@/features/products/hooks/use-products";
import { useSaveProduct } from "@/features/products/hooks/use-save-product";
import { useCategories } from "@/features/categories/hooks/use-categories";
import { deleteProduct, updateProduct } from "@/features/products/services/product-service";
import { useQueryClient } from "@tanstack/react-query";
import { productsQueryKey } from "@/features/products/hooks/use-products";

import { MovementModal } from "@/features/products/components/MovementModal";
import type { Product, ProductRequest } from "@/features/products/types/product";

const PAGE_SIZE = 10;

const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});

function getStatusParam(status: string): boolean | undefined {
  if (status === "ACTIVE") return true;
  if (status === "INACTIVE") return false;
  return undefined;
}

export default function ProductosPage() {
  return (
    <Suspense fallback={null}>
      <ProductosPageContent />
    </Suspense>
  );
}

function ProductosPageContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("categoria") ?? "ALL");
  const [stockStatus, setStockStatus] = useState("ALL");
  const [status, setStatus] = useState("ACTIVE");
  const [processingId, setProcessingId] = useState<number | null>(null);

  const statusParam = useMemo(() => getStatusParam(status), [status]);

  const {
    products: allProducts,
    isLoading: isLoadingAllProducts,
    error: allProductsError,
    refreshProducts: refreshAllProducts,
  } = useProducts();

  const {
    products,
    isLoading: isLoadingProducts,
    error: productsError,
    refreshProducts,
  } = useProducts(statusParam === undefined ? undefined : { estado: statusParam });

  const { saveProduct } = useSaveProduct();
  const {
    categories,
    isLoading: isLoadingCategories,
    error: categoriesError,
    refreshCategories,
  } = useCategories({ estado: true });

  const isLoading = isLoadingProducts || isLoadingCategories;
  const error = productsError ?? categoriesError;

  async function handleRetry() {
    await Promise.all([refreshProducts(), refreshAllProducts(), refreshCategories()]);
  }

  const [currentPage, setCurrentPage] = useState(1);

  const [drawerOpen, setDrawerOpen] = useState(
    searchParams.get("action") === "create",
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [movementOpen, setMovementOpen] = useState(false);
  const [movementProduct, setMovementProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        normalizedSearch === "" ||
        product.nombre.toLowerCase().includes(normalizedSearch) ||
        product.codigo.toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        category === "ALL" || product.categoriaId === Number(category);

      const matchesStock =
        stockStatus === "ALL" ||
        (stockStatus === "IN_STOCK" && product.stockActual > 0) ||
        (stockStatus === "OUT_OF_STOCK" && product.stockActual === 0);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, category, stockStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safeCurrentPage]);

  const activeProducts = useMemo(
    () => allProducts.filter((product) => product.estado),
    [allProducts],
  );

  const totalInventoryValue = useMemo(
    () =>
      activeProducts.reduce(
        (total, product) => total + product.precioCompra * product.stockActual,
        0,
      ),
    [activeProducts],
  );

  const projectedSalesValue = useMemo(
    () =>
      activeProducts.reduce(
        (total, product) => total + product.precioVenta * product.stockActual,
        0,
      ),
    [activeProducts],
  );

  const outOfStock = useMemo(
    () => activeProducts.filter((product) => product.stockActual === 0).length,
    [activeProducts],
  );

  const categoryDistribution = useMemo(() => {
    const stockByCategory = new Map<number, number>();
    let totalStock = 0;

    for (const product of activeProducts) {
      totalStock += product.stockActual;
      stockByCategory.set(
        product.categoriaId,
        (stockByCategory.get(product.categoriaId) ?? 0) + product.stockActual,
      );
    }

    return categories.map((categoryItem) => {
      const stock = stockByCategory.get(categoryItem.id) ?? 0;
      return {
        id: categoryItem.id,
        nombre: categoryItem.nombre,
        stock,
        percentage: totalStock > 0 ? Math.round((stock / totalStock) * 100) : 0,
      };
    });
  }, [activeProducts, categories]);

  function handleCreate() {
    setSelectedProduct(null);
    setDrawerOpen(true);
  }

  function handleEdit(product: Product) {
    setSelectedProduct(product);
    setDrawerOpen(true);
  }

  function handleMovement(product: Product) {
    setMovementProduct(product);
    setMovementOpen(true);
  }

  async function handleSaveProduct(data: ProductRequest) {
    await saveProduct({ product: selectedProduct, data });
    setDrawerOpen(false);
  }

  async function handleToggleProductStatus(product: Product) {
    const actionLabel = product.estado ? "desactivar" : "activar";
    const confirmed = window.confirm(
      `¿Seguro que deseas ${actionLabel} el producto "${product.nombre}" (${product.codigo})?`,
    );
    if (!confirmed) return;

    try {
      setProcessingId(product.id);
      if (product.estado) {
        await deleteProduct(product.id);
      } else {
        await updateProduct(product.id, {
          codigo: product.codigo,
          nombre: product.nombre,
          categoriaId: product.categoriaId,
          precioCompra: product.precioCompra,
          precioVenta: product.precioVenta,
          estado: true,
        });
      }
      await queryClient.invalidateQueries({ queryKey: productsQueryKey });
    } catch (error) {
      alert(
        getApiErrorMessage(
          error,
          product.estado
            ? "No se pudo desactivar el producto."
            : "No se pudo activar el producto.",
        ),
      );
    } finally {
      setProcessingId(null);
    }
  }

  function handleClearFilters() {
    setSearch("");
    setCategory("ALL");
    setStockStatus("ALL");
    setStatus("ACTIVE");
    setCurrentPage(1);
  }

  return (
    <main className="min-h-full bg-background px-4 py-6 text-on-surface sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
            <p className="mt-1 text-sm text-outline">
              Gestiona productos, precios y existencias del inventario.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-primary-container px-4 text-sm font-medium text-white transition hover:bg-accent-hover"
          >
            <PackagePlus size={17} />
            Nuevo producto
          </button>
        </div>

        <ProductStats
          totalProducts={allProducts.length}
          totalCategories={categories.length}
          outOfStock={outOfStock}
          inventoryValue={totalInventoryValue}
        />

        <div className="mt-6">
          <ProductFilters
            search={search}
            category={category}
            stockStatus={stockStatus}
            status={status}
            categories={categories}
            totalResults={filteredProducts.length}
            totalProducts={products.length}
            onSearchChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            onCategoryChange={(value) => {
              setCategory(value);
              setCurrentPage(1);
            }}
            onStockStatusChange={(value) => {
              setStockStatus(value);
              setCurrentPage(1);
            }}
            onStatusChange={(value) => {
              setStatus(value);
              setCurrentPage(1);
            }}
            onClear={handleClearFilters}
          />
        </div>

        <div className="mt-6">
          {isLoading || isLoadingAllProducts ? (
            <div className="rounded-xl border border-line bg-white p-10 text-center text-sm text-outline">
              Cargando productos...
            </div>
          ) : error || allProductsError ? (
            <div className="rounded-xl border border-line bg-white p-6 text-center">
              <p className="text-sm font-medium text-error">{error ?? allProductsError}</p>
              <button
                type="button"
                onClick={() => void handleRetry()}
                className="mt-2 text-xs font-medium text-primary-container hover:underline"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <ProductTable
              products={paginatedProducts}
              categories={categories}
              totalItems={filteredProducts.length}
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              onEdit={handleEdit}
              onMovement={handleMovement}
              onToggleStatus={(product) => void handleToggleProductStatus(product)}
              processingId={processingId}
            />
          )}
        </div>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <article className="rounded-xl border border-line bg-white p-5">
            <div className="mb-5">
              <h2 className="font-semibold">Distribución por categoría</h2>
              <p className="mt-1 text-xs text-outline">
                Stock actual agrupado por categoría
              </p>
            </div>

            <div className="space-y-4">
              {categoryDistribution.length === 0 ? (
                <p className="text-sm text-outline">No hay categorías registradas.</p>
              ) : (
                categoryDistribution.map((item) => (
                  <div key={item.id}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-sm text-on-surface">{item.nombre}</span>
                      <span className="text-xs text-outline">
                        {item.stock} uds. · {item.percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-container-low">
                      <div
                        className="h-full rounded-full bg-primary-container"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="rounded-xl border border-line bg-white p-5">
            <div className="mb-5">
              <h2 className="font-semibold">Resumen económico</h2>
              <p className="mt-1 text-xs text-outline">Valor actual de las existencias</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-outline">Valor de compra</span>
                <span className="text-sm font-semibold text-on-surface">
                  {currencyFormatter.format(totalInventoryValue)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-outline">Valor potencial de venta</span>
                <span className="text-sm font-semibold text-on-surface">
                  {currencyFormatter.format(projectedSalesValue)}
                </span>
              </div>

              <div className="border-t border-line-soft pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-on-surface">Margen potencial</span>
                  <span className="text-sm font-semibold text-primary-container">
                    {currencyFormatter.format(projectedSalesValue - totalInventoryValue)}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </section>

        <section className="mt-6 rounded-xl border border-line bg-white p-5">
          <div>
            <h2 className="font-semibold">Auditoría</h2>
            <p className="mt-1 text-xs text-outline">
              Las operaciones de inventario se registran automáticamente.
            </p>
          </div>
        </section>
      </div>

      {drawerOpen && (
        <ProductDrawer
          product={selectedProduct}
          categories={categories}
          onClose={() => setDrawerOpen(false)}
          onSave={handleSaveProduct}
        />
      )}

      {movementOpen && movementProduct && (
        <MovementModal
          product={movementProduct}
          onClose={() => setMovementOpen(false)}
        />
      )}
    </main>
  );
}
