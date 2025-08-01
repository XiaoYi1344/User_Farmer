"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import { Category } from "@/constant/type-res-api";
import { useProductContext } from "@/context/ProductContext";
import ProductCard from "./ProductCard";
import FilterSidebar from "./FilterSidebar";
import SkeletonCard from "./SkeletonCard";

const PRODUCTS_PER_PAGE = 6;

export default function ProductListPage({
  categories,
}: {
  categories: Category[];
}) {
  const { allProducts, isLoading } = useProductContext();
  const rawParams = useSearchParams();
  const router = useRouter();

  const searchParams = rawParams ?? new URLSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    searchParams.get("category") || null
  );
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 999999999]);
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page") || "1", 10)
  );

  // Sync URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (selectedCategory) params.set("category", selectedCategory);
    if (priceRange) params.set("price", priceRange.join("-"));
    params.set("page", currentPage.toString());
    router.replace(`?${params.toString()}`);
  }, [searchTerm, selectedCategory, priceRange, currentPage, router]);

  // Filtering logic
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const nameMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const categoryMatch = selectedCategory
        ? product.categoryId.toString() === selectedCategory
        : true;
      const priceMatch = product.price >= priceRange[0] && product.price <= priceRange[1];

      return nameMatch && categoryMatch && priceMatch;
    });
  }, [allProducts, searchTerm, selectedCategory, priceRange]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  return (
    <div className="flex flex-col md:flex-row gap-8 px-6 md:px-20 pt-40">
      <FilterSidebar
        categories={categories}
        products={allProducts}
        onSearch={setSearchTerm}
        onCategoryChange={setSelectedCategory}
        onPriceChange={setPriceRange}
      />

      <div className="flex-1">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {Array.from({ length: PRODUCTS_PER_PAGE }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage + searchTerm + selectedCategory + priceRange.join("-")}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
              >
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            </AnimatePresence>

            {totalPages > 1 && (
              <div className="flex justify-center mt-6 space-x-2">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1 border rounded transition-colors duration-200 text-sm ${
                      currentPage === i + 1
                        ? "bg-orange-500 text-white"
                        : "bg-white hover:bg-gray-100"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
