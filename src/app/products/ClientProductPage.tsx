// app/components/Home/Product/ClientProductPage.tsx
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Category } from "@/constant/type-res-api";

const ProductListPage = dynamic(() =>
  import("@/components/Home/Product/Product/ProductListPage"), {
  ssr: false,
});


export default function ClientProductPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories"); // ✅ Đổi đường dẫn tùy API bạn dùng
        const data = await res.json();
        setCategories(data);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) return <div className="pt-40 text-center">Đang tải danh mục...</div>;

  return <ProductListPage categories={categories} />;
}
