import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductGrid } from '../components/products/ProductGrid';
import { SafeImage } from '../components/ui/SafeImage';
import { EmptyState } from '../components/ui/EmptyState';

export const CollectionPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { collections, products } = useApp();

  const collection = collections.find((c) => c.slug === slug);

  const collectionProducts = useMemo(() => {
    if (!collection) return [];
    return products.filter(
      (p) =>
        p.status === 'approved' &&
        (p.collections.includes(collection.slug) ||
          (collection.slug === 'under-999' && (p.salePrice ?? p.price) < 1000))
    );
  }, [collection, products]);

  if (!collection) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={Sparkles}
          title="Collection not found"
          description="This curated edit may have moved. Browse our full handmade catalogue instead."
          actionLabel="Explore All Products"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#54264F] hover:underline mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Creations</span>
      </Link>

      <div className="rounded-3xl overflow-hidden bg-[#FAF1E6] border border-[#54264F]/10 grid grid-cols-1 lg:grid-cols-12 mb-12">
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-4">
          <span className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
            {collection.subtitle}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#28232A]">{collection.title}</h1>
          <p className="text-base text-[#5C535F] leading-relaxed max-w-xl">
            {collection.description}
          </p>
          <p className="text-xs font-medium text-[#54264F]">
            {collectionProducts.length} handcrafted pieces in this edit
          </p>
        </div>
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <SafeImage
            src={collection.image}
            alt={collection.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {collectionProducts.length > 0 ? (
        <ProductGrid products={collectionProducts} />
      ) : (
        <EmptyState
          icon={Sparkles}
          title="New pieces arriving soon"
          description="Explore the wider marketplace while creators restock this edit."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      )}
    </div>
  );
};
