import React, { useEffect, useState } from 'react';

export interface ProductImageItem {
  url: string;
  is_cover?: boolean;
}

export interface ProductSpecTable {
  tableTitle?: string;
  tableHeading: string;
  columns: string[];
  rows: string[][];
  notes: string;
}

export interface ProductSpecSection {
  sectionHeading: string;
  tableHeading?: string;
  columns?: string[];
  rows?: string[][];
  notes?: string;
  tables?: ProductSpecTable[];
}

export interface ProductFeatureCard {
  heading: string;
  points: string[];
}

export interface ProductFeatureSection {
  sectionHeading: string;
  cards: ProductFeatureCard[];
}

export interface ProductRecord {
  id: number;
  name: string;
  model?: string | null;
  category?: string;
  description: string;
  detailed_description?: string | null;
  specs?: string | null;
  image_url?: string | null;
  images?: ProductImageItem[];
  spec_section?: ProductSpecSection | null;
  feature_section?: ProductFeatureSection | null;
}

interface ProductsModuleProps {
  products: ProductRecord[];
  onRefresh: () => void;
}

const CATEGORIES = [
  'Furnace Systems',
  'Precision Dispensing',
  'Wafer Cleaning & Drying',
  'Process Control',
  'Gas & Vacuum',
];
const MANAGE_CATEGORIES_OPTION = '__manage_categories__';

const emptySpecTable = (): ProductSpecTable => ({
  tableTitle: '',
  tableHeading: 'Models & technical data',
  columns: ['Model', 'Specification'],
  rows: [['', '']],
  notes: '',
});

const emptySpecSection = (): { sectionHeading: string; tables: ProductSpecTable[] } => ({
  sectionHeading: 'Specifications',
  tables: [emptySpecTable()],
});

const emptyFeatureSection = (): ProductFeatureSection => ({
  sectionHeading: "What's included",
  cards: [],
});

export const ProductsModule: React.FC<ProductsModuleProps> = ({
  products,
  onRefresh,
}) => {
  const [mode, setMode] = useState<'list' | 'form' | 'preview'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);

  // Product Information
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [categories, setCategories] = useState<string[]>(CATEGORIES);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState('');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [images, setImages] = useState<ProductImageItem[]>([]);
  const [uploading, setUploading] = useState(false);

  // Technical Specifications
  const [specSection, setSpecSection] = useState<{ sectionHeading: string; tables: ProductSpecTable[] }>(emptySpecSection());

  // Product Features
  const [featureSection, setFeatureSection] = useState<ProductFeatureSection>(emptyFeatureSection());

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // List modals
  const [viewTarget, setViewTarget] = useState<ProductRecord | null>(null);
  const [viewImgIdx, setViewImgIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProductRecord | null>(null);
  const [categoryDeleteTarget, setCategoryDeleteTarget] = useState<string | null>(null);

  // Preview active image
  const [previewImgIdx, setPreviewImgIdx] = useState(0);

  useEffect(() => {
    let active = true;
    fetch('/api/categories')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.success || !Array.isArray(data.data)) {
          throw new Error(data.message || 'Failed to load categories.');
        }
        if (active) {
          const loadedCategories = Array.from(new Set(data.data as string[]));
          setCategories(loadedCategories);
          setCategory((current) =>
            loadedCategories.includes(current) ? current : loadedCategories[0] || ''
          );
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setCategoryError(error instanceof Error ? error.message : 'Failed to load categories.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setName('');
    setModel('');
    setCategory(categories[0] || CATEGORIES[0]);
    setDescription('');
    setSpecs('');
    setDetailedDescription('');
    setImages([]);
    setSpecSection(emptySpecSection());
    setFeatureSection(emptyFeatureSection());
    setErrorMsg('');
    setCategoryError('');
    setShowCategoryManager(false);
    setNewCategoryName('');
    setMode('form');
  };

  const populateFormFromProduct = (p: Partial<ProductRecord>) => {
    setName(p.name || '');
    setModel(p.model || '');
    const productCategory = p.category;
    if (productCategory) {
      setCategories((current) =>
        current.includes(productCategory) ? current : [...current, productCategory]
      );
    }
    setCategory(productCategory || CATEGORIES[0]);
    setDescription(p.description || '');
    setSpecs(p.specs || '');
    setDetailedDescription(p.detailed_description || '');

    if (Array.isArray(p.images) && p.images.length > 0) {
      setImages(p.images);
    } else if (p.image_url) {
      setImages([{ url: p.image_url, is_cover: true }]);
    } else {
      setImages([]);
    }

    if (p.spec_section && Array.isArray(p.spec_section.tables) && p.spec_section.tables.length > 0) {
      setSpecSection({
        sectionHeading: p.spec_section.sectionHeading ?? 'Specifications',
        tables: p.spec_section.tables,
      });
    } else if (p.spec_section && Array.isArray(p.spec_section.columns)) {
      setSpecSection({
        sectionHeading: p.spec_section.sectionHeading ?? 'Specifications',
        tables: [
          {
            tableHeading: p.spec_section.tableHeading ?? 'Models & technical data',
            columns: p.spec_section.columns.length > 0 ? p.spec_section.columns : ['Model', 'Specification'],
            rows: Array.isArray(p.spec_section.rows) ? p.spec_section.rows : [],
            notes: p.spec_section.notes ?? '',
          },
        ],
      });
    } else {
      setSpecSection(emptySpecSection());
    }

    if (p.feature_section && Array.isArray(p.feature_section.cards)) {
      setFeatureSection({
        sectionHeading: p.feature_section.sectionHeading || "What's included",
        cards: p.feature_section.cards,
      });
    } else {
      setFeatureSection(emptyFeatureSection());
    }
  };

  const openEditForm = (p: ProductRecord) => {
    setEditingId(p.id);
    populateFormFromProduct(p);
    setShowCategoryManager(false);
    setNewCategoryName('');

    setErrorMsg('');
    setMode('form');
  };

  const handleMultiImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setErrorMsg('');

    Promise.all(
      files.map(
        (file) =>
          new Promise<ProductImageItem | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = async () => {
              try {
                const res = await fetch('/api/upload', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ fileName: file.name, dataUrl: reader.result }),
                });
                const data = await res.json();
                if (data.success && data.url) {
                  resolve({ url: data.url, is_cover: false });
                  return;
                }
              } catch {
                // ignore
              }
              resolve(null);
            };
            reader.readAsDataURL(file);
          })
      )
    )
      .then((uploaded) => {
        const valid = uploaded.filter((u): u is ProductImageItem => u !== null);
        setImages((prev) => {
          const next = [...prev, ...valid];
          if (next.length > 0 && !next.some((img) => img.is_cover)) {
            next[0] = { ...next[0], is_cover: true };
          }
          return next;
        });
      })
      .finally(() => {
        setUploading(false);
        e.target.value = '';
      });
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setImages(next);
  };

  const setCoverImage = (idx: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, is_cover: i === idx })));
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((img) => img.is_cover)) {
        next[0] = { ...next[0], is_cover: true };
      }
      return next;
    });
  };

  // Specification table helpers
  const addTable = () => {
    setSpecSection((prev) => ({
      ...prev,
      tables: [...prev.tables, emptySpecTable()],
    }));
  };

  const removeTable = (tIdx: number) => {
    if (specSection.tables.length <= 1) return;
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.filter((_, i) => i !== tIdx),
    }));
  };

  const updateTableField = (tIdx: number, field: 'tableTitle' | 'tableHeading' | 'notes', val: string) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) => (i === tIdx ? { ...t, [field]: val } : t)),
    }));
  };

  const addColumn = (tIdx: number) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) =>
        i === tIdx
          ? {
              ...t,
              columns: [...t.columns, `Column ${t.columns.length + 1}`],
              rows: t.rows.map((r) => [...r, '']),
            }
          : t
      ),
    }));
  };

  const removeColumn = (tIdx: number, colIdx: number) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) =>
        i === tIdx && t.columns.length > 1
          ? {
              ...t,
              columns: t.columns.filter((_, ci) => ci !== colIdx),
              rows: t.rows.map((r) => r.filter((_, ci) => ci !== colIdx)),
            }
          : t
      ),
    }));
  };

  const moveColumn = (tIdx: number, colIdx: number, dir: -1 | 1) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) => {
        if (i !== tIdx) return t;
        const target = colIdx + dir;
        if (target < 0 || target >= t.columns.length) return t;
        const cols = [...t.columns];
        [cols[colIdx], cols[target]] = [cols[target], cols[colIdx]];
        const rows = t.rows.map((r) => {
          const nr = [...r];
          [nr[colIdx], nr[target]] = [nr[target], nr[colIdx]];
          return nr;
        });
        return { ...t, columns: cols, rows };
      }),
    }));
  };

  const updateColumnHeading = (tIdx: number, colIdx: number, val: string) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) =>
        i === tIdx
          ? { ...t, columns: t.columns.map((c, ci) => (ci === colIdx ? val : c)) }
          : t
      ),
    }));
  };

  const addRow = (tIdx: number) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) =>
        i === tIdx ? { ...t, rows: [...t.rows, t.columns.map(() => '')] } : t
      ),
    }));
  };

  const removeRow = (tIdx: number, rowIdx: number) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) =>
        i === tIdx ? { ...t, rows: t.rows.filter((_, ri) => ri !== rowIdx) } : t
      ),
    }));
  };

  const moveRow = (tIdx: number, rowIdx: number, dir: -1 | 1) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) => {
        if (i !== tIdx) return t;
        const target = rowIdx + dir;
        if (target < 0 || target >= t.rows.length) return t;
        const rows = [...t.rows];
        [rows[rowIdx], rows[target]] = [rows[target], rows[rowIdx]];
        return { ...t, rows };
      }),
    }));
  };

  const updateCell = (tIdx: number, rowIdx: number, colIdx: number, val: string) => {
    setSpecSection((prev) => ({
      ...prev,
      tables: prev.tables.map((t, i) =>
        i === tIdx
          ? {
              ...t,
              rows: t.rows.map((r, ri) =>
                ri === rowIdx ? r.map((c, ci) => (ci === colIdx ? val : c)) : r
              ),
            }
          : t
      ),
    }));
  };

  // Feature card helpers
  const addFeatureCard = () => {
    setFeatureSection((prev) => ({
      ...prev,
      cards: [...prev.cards, { heading: '', points: [''] }],
    }));
  };

  const removeFeatureCard = (cardIdx: number) => {
    setFeatureSection((prev) => ({
      ...prev,
      cards: prev.cards.filter((_, i) => i !== cardIdx),
    }));
  };

  const updateCardHeading = (cardIdx: number, val: string) => {
    setFeatureSection((prev) => ({
      ...prev,
      cards: prev.cards.map((c, i) => (i === cardIdx ? { ...c, heading: val } : c)),
    }));
  };

  const addFeaturePoint = (cardIdx: number) => {
    setFeatureSection((prev) => ({
      ...prev,
      cards: prev.cards.map((c, i) =>
        i === cardIdx ? { ...c, points: [...c.points, ''] } : c
      ),
    }));
  };

  const removeFeaturePoint = (cardIdx: number, ptIdx: number) => {
    setFeatureSection((prev) => ({
      ...prev,
      cards: prev.cards.map((c, i) =>
        i === cardIdx
          ? { ...c, points: c.points.filter((_, pi) => pi !== ptIdx) }
          : c
      ),
    }));
  };

  const updateFeaturePoint = (cardIdx: number, ptIdx: number, val: string) => {
    setFeatureSection((prev) => ({
      ...prev,
      cards: prev.cards.map((c, i) =>
        i === cardIdx
          ? { ...c, points: c.points.map((pt, pi) => (pi === ptIdx ? val : pt)) }
          : c
      ),
    }));
  };

  const handleSaveProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Product Name is required.');
      return;
    }
    setSaving(true);
    setErrorMsg('');

    const cleanedTables = specSection.tables
      .map((t) => ({
        ...t,
        rows: t.rows.filter((r) => r.some((cell) => cell.trim() !== '')),
      }))
      .filter((t) => t.columns.length > 0 && t.rows.length > 0);
    const cleanedCards = featureSection.cards
      .map((c) => ({
        heading: c.heading.trim(),
        points: c.points.map((p) => p.trim()).filter(Boolean),
      }))
      .filter((c) => c.heading || c.points.length > 0);

    const payload = {
      name: name.trim(),
      model: model.trim() || null,
      category,
      description: description.trim(),
      specs: specs.trim() || null,
      detailed_description: detailedDescription.trim() || null,
      images,
      spec_section:
        cleanedTables.length > 0
          ? { sectionHeading: specSection.sectionHeading, tables: cleanedTables }
          : null,
      feature_section:
        cleanedCards.length > 0
          ? { sectionHeading: featureSection.sectionHeading, cards: cleanedCards }
          : null,
    };

    try {
      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Failed to save product.');
        return;
      }
      setMode('list');
      onRefresh();
    } catch {
      setErrorMsg('Unable to reach server.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async () => {
    if (creatingCategory) return;
    const trimmedName = newCategoryName.trim();
    if (!trimmedName) {
      setCategoryError('Enter a category name.');
      return;
    }
    setCreatingCategory(true);
    setCategoryError('');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmedName }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || typeof data.data?.name !== 'string') {
        setCategoryError(data.message || 'Failed to create category.');
        return;
      }
      setCategories((current) =>
        current.includes(data.data.name) ? current : [...current, data.data.name]
      );
      setCategory(data.data.name);
      setNewCategoryName('');
    } catch {
      setCategoryError('Unable to reach server.');
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleDeleteCategory = async (categoryName: string) => {
    if (deletingCategory || categoryDeleteTarget !== categoryName) return;
    setDeletingCategory(categoryName);
    setCategoryError('');
    try {
      const res = await fetch(`/api/categories/${encodeURIComponent(categoryName)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setCategoryError(data.message || 'Failed to delete category.');
        return;
      }
      const remaining = categories.filter((item) => item !== categoryName);
      setCategories(remaining);
      if (category === categoryName) {
        setCategory(remaining[0] || CATEGORIES[0]);
      }
      setCategoryDeleteTarget(null);
    } catch {
      setCategoryError('Unable to reach server.');
    } finally {
      setDeletingCategory(null);
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    await fetch(`/api/products/${deleteTarget.id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    onRefresh();
  };

  // ==================== PREVIEW MODE ====================
  if (mode === 'preview') {
    const activeImg = images[previewImgIdx]?.url || images[0]?.url || null;
    const highlightTags = specs
      .split(/[,;•|]/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 3);
    const cleanedTables = specSection.tables
      .map((t) => ({
        ...t,
        rows: t.rows.filter((r) => r.some((c) => c.trim() !== '')),
      }))
      .filter((t) => t.columns.length > 0 && t.rows.length > 0);
    const hasSpecs = cleanedTables.length > 0;
    const cleanedCards = featureSection.cards.filter(
      (c) => c.heading.trim() || c.points.some((pt) => pt.trim())
    );

    return (
      <div style={{ width: '100%' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
            padding: '14px 20px',
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #e5e7eb',
          }}
        >
          <span style={{ fontWeight: 600, fontSize: 15 }}>
            Product Detail Preview
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => setMode('form')}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Back to Edit
            </button>
            <button
              type="button"
              className="admin-cta-btn admin-cta-primary"
              onClick={() => handleSaveProduct()}
              disabled={saving}
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                background: '#ef0715',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>

        <div
          style={{
            background: 'linear-gradient(to bottom, #f6f6f6, #efefef)',
            borderRadius: 16,
            padding: 32,
            border: '1px solid #e5e7eb',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
              gap: 40,
              alignItems: 'start',
            }}
          >
            <div>
              <div
                style={{
                  aspectRatio: '4 / 3',
                  borderRadius: 18,
                  border: '1px solid rgba(0,0,0,0.06)',
                  background: 'radial-gradient(circle at 30% 20%, #ffffff, #eceef1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 24,
                }}
              >
                {activeImg ? (
                  <img
                    src={activeImg}
                    alt={name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <span style={{ color: '#9ca3af', fontSize: 13 }}>No image</span>
                )}
              </div>
              {images.length > 1 && (
                <div style={{ display: 'flex', gap: 10, marginTop: 12, overflowX: 'auto' }}>
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPreviewImgIdx(i)}
                      style={{
                        width: 80,
                        height: 64,
                        borderRadius: 10,
                        border: i === previewImgIdx ? '2px solid #ef0715' : '2px solid transparent',
                        background: '#ffffff',
                        padding: 4,
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={img.url}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#ef0715',
                }}
              >
                {category}
              </span>
              <h1 style={{ margin: '8px 0 0', fontSize: 32, fontWeight: 500 }}>
                {name || 'Untitled Product'}
              </h1>
              {model && (
                <p style={{ margin: '8px 0 0', fontSize: 13, color: '#6b7280' }}>
                  Model: {model}
                </p>
              )}
              {description && (
                <p style={{ margin: '16px 0 0', fontSize: 16, lineHeight: 1.65, color: '#3a3637' }}>
                  {description}
                </p>
              )}
              {highlightTags.length > 0 && (
                <div
                  style={{
                    marginTop: 22,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(125px, 100%), 1fr))',
                    gap: 10,
                  }}
                >
                  {highlightTags.map((tag) => (
                    <div
                      key={tag}
                      style={{
                        borderRadius: 12,
                        border: '1px solid rgba(0,0,0,0.06)',
                        backgroundColor: '#ffffff',
                        padding: '12px 14px',
                        fontSize: 13,
                        fontWeight: 500,
                        lineHeight: 1.35,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          display: 'block',
                          width: 20,
                          height: 4,
                          borderRadius: 999,
                          backgroundColor: '#ef0715',
                          marginBottom: 6,
                        }}
                      />
                      {tag}
                    </div>
                  ))}
                </div>
              )}
              {detailedDescription && (
                <p style={{ margin: '14px 0 0', fontSize: 14.5, lineHeight: 1.7, color: '#4a4646', whiteSpace: 'pre-line' }}>
                  {detailedDescription}
                </p>
              )}
            </div>
          </div>

          {hasSpecs && (
            <div style={{ marginTop: 40, background: '#ffffff', borderRadius: 16, padding: 28 }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#ef0715' }}>
                {specSection.sectionHeading || 'Specifications'}
              </span>
              {cleanedTables.map((tbl, ti) => (
                <div key={ti} style={{ marginTop: ti === 0 ? 8 : 28 }}>
                  <h2 style={{ margin: '0 0 18px', fontSize: 24, fontWeight: 500 }}>
                    {tbl.tableHeading || 'Models & technical data'}
                  </h2>
                  <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, textAlign: 'left' }}>
                      <thead style={{ background: '#f6f5f4', fontSize: 11.5, textTransform: 'uppercase', color: '#6b7280' }}>
                        <tr>
                          {tbl.columns.map((col, ci) => (
                            <th key={ci} style={{ padding: '12px 14px', fontWeight: 600 }}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tbl.rows.map((row, ri) => (
                          <tr key={ri} style={{ borderTop: '1px solid #e5e7eb' }}>
                            {row.map((cell, ci) => (
                              <td key={ci} style={{ padding: '12px 14px', fontWeight: ci === 0 ? 600 : 400 }}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {tbl.notes && (
                    <p style={{ marginTop: 10, fontSize: 12.5, color: '#6b7280' }}>
                      {tbl.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {cleanedCards.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <h2 style={{ margin: '0 0 16px', fontSize: 24, fontWeight: 500 }}>
                {featureSection.sectionHeading || "What's included"}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 245px), 1fr))', gap: 16 }}>
                {cleanedCards.map((card, ci) => (
                  <div key={ci} style={{ background: '#ffffff', borderRadius: 14, padding: 20, border: '1px solid #e5e7eb' }}>
                    <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600 }}>{card.heading}</h3>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.65, color: '#4a4646' }}>
                      {card.points.filter(Boolean).map((pt, pi) => (
                        <li key={pi}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== FULL-PAGE ADD / EDIT FORM ====================
  if (mode === 'form') {
    return (
      <div className="admin-product-form" style={{ width: '100%' }}>
        <style>{`
          .admin-product-form input:not([type="file"]):not([type="checkbox"]):not([type="radio"]),
          .admin-product-form select,
          .admin-product-form textarea {
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
          }
          .admin-product-form input:not([type="file"]):not([type="checkbox"]):not([type="radio"]):focus,
          .admin-product-form select:focus,
          .admin-product-form textarea:focus {
            outline: none;
            border-color: #ef0715 !important;
            box-shadow: 0 0 0 3px rgba(239, 7, 21, 0.12);
          }
          .admin-cta-btn {
            transition: transform 0.18s ease, box-shadow 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
          }
          .admin-cta-btn:hover:not(:disabled) {
            transform: translateY(-1px);
          }
          .admin-cta-btn:active:not(:disabled) {
            transform: translateY(0);
          }
          .admin-cta-secondary {
            border: 1.5px solid #cbd5e1 !important;
            box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
          }
          .admin-cta-secondary:hover:not(:disabled) {
            border-color: #94a3b8 !important;
            background-color: #f8fafc !important;
            box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
          }
          .admin-cta-outline {
            border: 1.5px solid #1e293b !important;
            box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
          }
          .admin-cta-outline:hover:not(:disabled) {
            background-color: #1e293b !important;
            color: #ffffff !important;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.16);
          }
          .admin-cta-primary {
            border: 1.5px solid #b90510 !important;
            box-shadow: 0 3px 10px rgba(239, 7, 21, 0.25);
          }
          .admin-cta-primary:hover:not(:disabled) {
            background-color: #d60612 !important;
            box-shadow: 0 6px 16px rgba(239, 7, 21, 0.35);
          }
        `}</style>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              onClick={() => setMode('list')}
              aria-label="Back to products"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: 8,
                background: '#ffffff',
                color: '#374151',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <svg
                width="20"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 5 5 12 12 19" />
              </svg>
            </button>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              id="admin-product-doc-upload"
              type="file"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async () => {
                  try {
                    const res = await fetch('/api/products/import-document', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        fileName: file.name,
                        mimeType: file.type,
                        fileData: String(reader.result || ''),
                        parseOnly: true,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok || !data.success) {
                      alert(data.message || 'Failed to import product from document');
                      return;
                    }
                    if (data.data) {
                      populateFormFromProduct(data.data);
                    }
                  } catch {
                    alert('Failed to upload document');
                  }
                };
                reader.readAsDataURL(file);
              }}
            />
            <button
              type="button"
              className="admin-cta-btn admin-cta-secondary"
              onClick={() => document.getElementById('admin-product-doc-upload')?.click()}
              style={{
                padding: '9px 18px',
                borderRadius: 10,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#111827',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              + Upload Document
            </button>
          </div>
        </div>

        {errorMsg && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 10,
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              fontSize: 13,
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* SECTION 1: PRODUCT INFORMATION */}
          <section
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              border: '1px solid #e5e7eb',
            }}
          >
            <h2 style={{ margin: '0 0 18px', fontSize: 17, fontWeight: 600 }}>
              1. Product Information
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 245px), 1fr))', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                  Product Name *
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Furnace Processing Systems"
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 13.5,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                  Model
                </label>
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Model 5604 / 5804"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 13.5,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    if (e.target.value === MANAGE_CATEGORIES_OPTION) {
                      setShowCategoryManager(true);
                      setCategoryError('');
                      return;
                    }
                    setCategory(e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 13.5,
                    background: '#ffffff',
                    boxSizing: 'border-box',
                  }}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value={MANAGE_CATEGORIES_OPTION}>+ Add category...</option>
                </select>
                {categoryError && !showCategoryManager && (
                  <div style={{ marginTop: 6, color: '#dc2626', fontSize: 11.5 }}>
                    {categoryError}
                  </div>
                )}
              </div>
            </div>

            {showCategoryManager && (
              <div
                role="presentation"
                onClick={() => {
                  if (!creatingCategory && !deletingCategory) {
                    setShowCategoryManager(false);
                    setCategoryDeleteTarget(null);
                    setCategoryError('');
                  }
                }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 4000,
                  background: 'rgba(0,0,0,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 20,
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="category-manager-title"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: '100%',
                    maxWidth: 460,
                    maxHeight: 'calc(var(--screen-height) - 40px)',
                    overflowY: 'auto',
                    boxSizing: 'border-box',
                    padding: 24,
                    borderRadius: 14,
                    background: '#ffffff',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 id="category-manager-title" style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>
                      {categoryDeleteTarget ? 'Delete category?' : 'Manage categories'}
                    </h3>
                    <button
                      type="button"
                      aria-label="Close category manager"
                      onClick={() => {
                        setShowCategoryManager(false);
                        setCategoryDeleteTarget(null);
                        setCategoryError('');
                      }}
                      disabled={creatingCategory || deletingCategory !== null}
                      style={{
                        width: 30,
                        height: 30,
                        border: '1px solid #e5e7eb',
                        borderRadius: 7,
                        background: '#ffffff',
                        color: '#374151',
                        fontSize: 19,
                        cursor: 'pointer',
                      }}
                    >
                      ×
                    </button>
                  </div>
                  {categoryDeleteTarget ? (
                    <div>
                      <div
                        aria-hidden="true"
                        style={{
                          width: 44,
                          height: 44,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginBottom: 14,
                          borderRadius: '50%',
                          background: '#fef2f2',
                          color: '#dc2626',
                          fontSize: 22,
                          fontWeight: 600,
                        }}
                      >
                        !
                      </div>
                      <p style={{ margin: '0 0 8px', color: '#374151', fontSize: 14, lineHeight: 1.5 }}>
                        Are you sure you want to delete <strong>{categoryDeleteTarget}</strong>?
                      </p>
                      <p style={{ margin: '0 0 18px', color: '#6b7280', fontSize: 12.5, lineHeight: 1.5 }}>
                        This action cannot be undone. Categories used by products cannot be deleted.
                      </p>
                      {categoryError && (
                        <div role="alert" style={{ marginBottom: 14, color: '#dc2626', fontSize: 12 }}>
                          {categoryError}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryDeleteTarget(null);
                            setCategoryError('');
                          }}
                          disabled={deletingCategory !== null}
                          style={{
                            padding: '9px 13px',
                            border: '1px solid #d1d5db',
                            borderRadius: 7,
                            background: '#ffffff',
                            color: '#374151',
                            fontSize: 12.5,
                            fontWeight: 500,
                            cursor: 'pointer',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCategory(categoryDeleteTarget)}
                          disabled={deletingCategory !== null}
                          style={{
                            padding: '9px 13px',
                            border: 'none',
                            borderRadius: 7,
                            background: '#dc2626',
                            color: '#ffffff',
                            fontSize: 12.5,
                            fontWeight: 600,
                            cursor: deletingCategory ? 'wait' : 'pointer',
                          }}
                        >
                          {deletingCategory === categoryDeleteTarget ? 'Deleting...' : 'Delete category'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                  <label htmlFor="new-product-category" style={{ display: 'block', marginBottom: 6, fontSize: 12.5, fontWeight: 500 }}>
                    Add a category
                  </label>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                    <input
                      id="new-product-category"
                      value={newCategoryName}
                      disabled={creatingCategory}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleCreateCategory();
                        }
                      }}
                      maxLength={120}
                      placeholder="Category name"
                      style={{
                        minWidth: 0,
                        flex: 1,
                        padding: '9px 11px',
                        borderRadius: 7,
                        border: '1px solid #d1d5db',
                        fontSize: 13,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => void handleCreateCategory()}
                      disabled={creatingCategory || deletingCategory !== null}
                      style={{
                        padding: '8px 12px',
                        border: 'none',
                        borderRadius: 7,
                        background: '#ef0715',
                        color: '#ffffff',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: creatingCategory ? 'wait' : 'pointer',
                      }}
                    >
                      {creatingCategory ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                  <div style={{ marginBottom: 7, fontSize: 12.5, fontWeight: 500 }}>
                    Existing categories
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {categories.map((item) => (
                      <div
                        key={item}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          padding: '8px 10px',
                          border: '1px solid #e5e7eb',
                          borderRadius: 7,
                          fontSize: 13,
                        }}
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryDeleteTarget(item);
                            setCategoryError('');
                          }}
                          disabled={creatingCategory || deletingCategory !== null}
                          style={{
                            padding: '5px 8px',
                            border: '1px solid #fecaca',
                            borderRadius: 6,
                            background: '#ffffff',
                            color: '#dc2626',
                            fontSize: 11.5,
                            cursor: deletingCategory === item ? 'wait' : 'pointer',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                  {categoryError && (
                    <div role="alert" style={{ marginTop: 12, color: '#dc2626', fontSize: 12 }}>
                      {categoryError}
                    </div>
                  )}
                  <p style={{ margin: '12px 0 0', color: '#6b7280', fontSize: 11.5, lineHeight: 1.5 }}>
                    Categories assigned to existing products cannot be deleted.
                  </p>
                    </>
                  )}
                </div>
              </div>
            )}

            <div style={{ marginTop: 14 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                Short Description
              </label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary shown on product cards"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #d1d5db',
                  fontSize: 13.5,
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginTop: 14 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                Highlight Tags (comma-separated)
              </label>
              <input
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="e.g. 75-200 mm wafers, 350-1350 °C, 4 tube levels per bank"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #d1d5db',
                  fontSize: 13.5,
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginTop: 14 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                Detailed Description
              </label>
              <textarea
                value={detailedDescription}
                onChange={(e) => setDetailedDescription(e.target.value)}
                placeholder="Full technical overview shown on the product detail page..."
                rows={4}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #d1d5db',
                  fontSize: 13.5,
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginTop: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <label style={{ fontSize: 12.5, fontWeight: 500 }}>
                  Product Images ({images.length})
                </label>
                <label
                  className="admin-cta-btn"
                  style={{
                    padding: '8px 14px',
                    borderRadius: 8,
                    border: '1px solid #fecaca',
                    background: '#f9fafb',
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {uploading ? 'Uploading...' : '+ Upload Images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiImageUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {images.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {images.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      style={{
                        width: 150,
                        borderRadius: 10,
                        border: img.is_cover ? '2px solid #ef0715' : '1px solid #e5e7eb',
                        padding: 8,
                        background: '#f9fafb',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff', borderRadius: 6 }}>
                        <img src={img.url} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                      </div>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'space-between', fontSize: 11 }}>
                        <button type="button" onClick={() => moveImage(idx, -1)} disabled={idx === 0} style={{ padding: '2px 6px', cursor: 'pointer' }}>←</button>
                        <button type="button" onClick={() => setCoverImage(idx)} style={{ padding: '2px 6px', cursor: 'pointer', color: img.is_cover ? '#ef0715' : '#374151', fontWeight: img.is_cover ? 600 : 400 }}>
                          {img.is_cover ? 'Cover' : 'Set Cover'}
                        </button>
                        <button type="button" onClick={() => moveImage(idx, 1)} disabled={idx === images.length - 1} style={{ padding: '2px 6px', cursor: 'pointer' }}>→</button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        style={{ padding: '3px 6px', fontSize: 11, border: 'none', background: '#fee2e2', color: '#dc2626', borderRadius: 6, cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 2: TECHNICAL SPECIFICATIONS */}
          <section
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              border: '1px solid #e5e7eb',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>
                2. Technical Specifications
              </h2>
              <button
                type="button"
                className="admin-cta-btn"
                onClick={addTable}
                style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid #fecaca', background: '#f9fafb', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
              >
                + Add Table
              </button>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                Section Heading
              </label>
              <input
                value={specSection.sectionHeading}
                onChange={(e) => setSpecSection((p) => ({ ...p, sectionHeading: e.target.value }))}
                placeholder="Specifications"
                style={{ width: '100%', maxWidth: 420, padding: '9px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 13.5, boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {specSection.tables.map((tbl, tIdx) => (
                <div
                  key={tIdx}
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: 12,
                    padding: 16,
                    background: '#f9fafb',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                    <input
                      value={tbl.tableHeading}
                      onChange={(e) => updateTableField(tIdx, 'tableHeading', e.target.value)}
                      placeholder="Table Heading (e.g. Models & technical data)"
                      style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 13.5, fontWeight: 500, background: '#ffffff' }}
                    />
                    <input
                      value={tbl.tableTitle || ''}
                      onChange={(e) => updateTableField(tIdx, 'tableTitle', e.target.value)}
                      placeholder="Table Title (e.g. MODELS & SPECIFICATIONS)"
                      style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 13.5, fontWeight: 500, background: '#ffffff' }}
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="admin-cta-btn"
                        onClick={() => addColumn(tIdx)}
                        style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#ffffff', fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}
                      >
                        + Add Column
                      </button>
                      <button
                        type="button"
                        className="admin-cta-btn"
                        onClick={() => addRow(tIdx)}
                        style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#ffffff', fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}
                      >
                        + Add Row
                      </button>
                      {specSection.tables.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTable(tIdx)}
                          style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}
                        >
                          Remove Table
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: 10, background: '#ffffff' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead style={{ background: '#f9fafb' }}>
                        <tr>
                          <th style={{ width: 90, padding: 8, borderBottom: '1px solid #e5e7eb', fontSize: 11, color: '#6b7280' }}>
                            Row
                          </th>
                          {tbl.columns.map((col, ci) => (
                            <th key={ci} style={{ padding: 8, borderBottom: '1px solid #e5e7eb', minWidth: 160 }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <input
                                  value={col}
                                  onChange={(e) => updateColumnHeading(tIdx, ci, e.target.value)}
                                  placeholder={`Column ${ci + 1}`}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid #d1d5db', fontWeight: 600, fontSize: 12.5, boxSizing: 'border-box' }}
                                />
                                <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                                  <button type="button" title="Move column left" aria-label="Move column left" onClick={() => moveColumn(tIdx, ci, -1)} disabled={ci === 0} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #d1d5db', background: '#ffffff', color: '#374151', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: ci === 0 ? 'not-allowed' : 'pointer', opacity: ci === 0 ? 0.4 : 1 }}>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                                  </button>
                                  <button type="button" title="Remove column" aria-label="Remove column" onClick={() => removeColumn(tIdx, ci)} disabled={tbl.columns.length <= 1} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: tbl.columns.length <= 1 ? 'not-allowed' : 'pointer', opacity: tbl.columns.length <= 1 ? 0.4 : 1 }}>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                  </button>
                                  <button type="button" title="Move column right" aria-label="Move column right" onClick={() => moveColumn(tIdx, ci, 1)} disabled={ci === tbl.columns.length - 1} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #d1d5db', background: '#ffffff', color: '#374151', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: ci === tbl.columns.length - 1 ? 'not-allowed' : 'pointer', opacity: ci === tbl.columns.length - 1 ? 0.4 : 1 }}>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                                  </button>
                                </div>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tbl.rows.map((row, ri) => (
                          <tr key={ri} style={{ borderTop: '1px solid #e5e7eb' }}>
                            <td style={{ padding: 8, textAlign: 'center' }}>
                              <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                                <button type="button" title="Move row up" aria-label="Move row up" onClick={() => moveRow(tIdx, ri, -1)} disabled={ri === 0} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #d1d5db', background: '#ffffff', color: '#374151', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: ri === 0 ? 'not-allowed' : 'pointer', opacity: ri === 0 ? 0.4 : 1 }}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
                                </button>
                                <button type="button" title="Remove row" aria-label="Remove row" onClick={() => removeRow(tIdx, ri)} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                </button>
                                <button type="button" title="Move row down" aria-label="Move row down" onClick={() => moveRow(tIdx, ri, 1)} disabled={ri === tbl.rows.length - 1} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #d1d5db', background: '#ffffff', color: '#374151', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: ri === tbl.rows.length - 1 ? 'not-allowed' : 'pointer', opacity: ri === tbl.rows.length - 1 ? 0.4 : 1 }}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                                </button>
                              </div>
                            </td>
                            {row.map((cell, ci) => (
                              <td key={ci} style={{ padding: 8 }}>
                                <input
                                  value={cell}
                                  onChange={(e) => updateCell(tIdx, ri, ci, e.target.value)}
                                  placeholder="Value..."
                                  style={{ width: '100%', padding: '7px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 13, boxSizing: 'border-box' }}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ marginTop: 12 }}>
                    <input
                      value={tbl.notes}
                      onChange={(e) => updateTableField(tIdx, 'notes', e.target.value)}
                      placeholder="Additional Technical Notes (Optional)"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 13, background: '#ffffff', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 3: PRODUCT FEATURES */}
          <section
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              border: '1px solid #e5e7eb',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>
                3. Product Features
              </h2>
              <button
                type="button"
                className="admin-cta-btn"
                onClick={addFeatureCard}
                style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid #fecaca', background: '#f9fafb', fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}
              >
                + Add Feature Card
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6 }}>
                Features Section Heading
              </label>
              <input
                value={featureSection.sectionHeading}
                onChange={(e) => setFeatureSection((p) => ({ ...p, sectionHeading: e.target.value }))}
                placeholder="What's included"
                style={{ width: '100%', maxWidth: 420, padding: '9px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 13.5, boxSizing: 'border-box' }}
              />
            </div>

            {featureSection.cards.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
                No feature cards added yet. Click &ldquo;+ Add Feature Card&rdquo; to create one.
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 16 }}>
                {featureSection.cards.map((card, cardIdx) => (
                  <div
                    key={cardIdx}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: 12,
                      padding: 16,
                      background: '#f9fafb',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        value={card.heading}
                        onChange={(e) => updateCardHeading(cardIdx, e.target.value)}
                        placeholder="Card Heading"
                        style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontWeight: 600, fontSize: 13.5 }}
                      />
                      <button
                        type="button"
                        onClick={() => removeFeatureCard(cardIdx)}
                        style={{ padding: '7px 10px', borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                      >
                        Remove Card
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {card.points.map((pt, ptIdx) => (
                        <div key={ptIdx} style={{ display: 'flex', gap: 6 }}>
                          <input
                            value={pt}
                            onChange={(e) => updateFeaturePoint(cardIdx, ptIdx, e.target.value)}
                            placeholder={`Feature point ${ptIdx + 1}`}
                            style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#ffffff' }}
                          />
                          <button
                            type="button"
                            onClick={() => removeFeaturePoint(cardIdx, ptIdx)}
                            style={{ padding: '0 10px', borderRadius: 6, border: 'none', background: '#fef2f2', color: '#dc2626', cursor: 'pointer' }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addFeaturePoint(cardIdx)}
                      style={{ alignSelf: 'flex-start', padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#ffffff', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
                    >
                      + Add Feature Point
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* BOTTOM ACTION BAR */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              padding: '20px 0 4px',
            }}
          >
            <button
              type="button"
              className="admin-cta-btn admin-cta-secondary"
              onClick={() => setMode('list')}
              disabled={saving}
              style={{
                height: 42,
                padding: '0 20px',
                borderRadius: 10,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#111827',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="admin-cta-btn admin-cta-outline"
              onClick={() => {
                setPreviewImgIdx(0);
                setMode('preview');
              }}
              disabled={saving}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                height: 42,
                padding: '0 18px',
                borderRadius: 10,
                border: '1px solid #1a1a1a',
                background: '#ffffff',
                color: '#1a1a1a',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Preview
            </button>
            <button
              type="submit"
              className="admin-cta-btn admin-cta-primary"
              disabled={saving}
              style={{
                height: 42,
                padding: '0 20px',
                borderRadius: 10,
                border: 'none',
                background: '#ef0715',
                color: '#ffffff',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==================== PRODUCTS DASHBOARD (LIST) ====================
  const viewImages: ProductImageItem[] =
    viewTarget
      ? viewTarget.images && viewTarget.images.length > 0
        ? viewTarget.images
        : viewTarget.image_url
          ? [{ url: viewTarget.image_url }]
          : []
      : [];
  const activeViewImgIdx = Math.min(viewImgIdx, Math.max(viewImages.length - 1, 0));

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Products</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, model, or category..."
              style={{
                width: 240,
                padding: '9px 14px 9px 34px',
                borderRadius: 9999,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                fontSize: 13,
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9ca3af',
                fontSize: 13,
                pointerEvents: 'none',
              }}
            >
              🔍
            </span>
          </div>
          <button
            type="button"
            onClick={openAddForm}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              border: 'none',
              background: '#ef0715',
              color: '#ffffff',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            + Add Product
          </button>
        </div>
      </div>

      {(() => {
        const q = searchQuery.trim().toLowerCase();
        const filteredProducts = q
          ? products.filter(
              (p) =>
                p.name?.toLowerCase().includes(q) ||
                p.model?.toLowerCase().includes(q) ||
                p.category?.toLowerCase().includes(q) ||
                p.description?.toLowerCase().includes(q)
            )
          : products;
        if (filteredProducts.length === 0) {
          return (
            <p style={{ fontSize: 14, color: '#6b7280' }}>
              {products.length === 0 ? 'No products added yet.' : 'No matching products found.'}
            </p>
          );
        }
        return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))',
            gap: 16,
          }}
        >
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: '#ffffff',
                borderRadius: 14,
                border: '1px solid #e5e7eb',
                overflow: 'hidden',
                fontSize: 14,
              }}
            >
              <div>
                <div
                  style={{
                    height: 160,
                    background: 'linear-gradient(to bottom right, #ffffff, #f3f4f6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottom: '1px solid #f3f4f6',
                    padding: 12,
                  }}
                >
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <span style={{ fontSize: 12, color: '#9ca3af' }}>No image</span>
                  )}
                </div>
                <div style={{ padding: '14px 16px 10px' }}>
                  <div style={{ fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>
                    {p.name}
                  </div>
                  {p.model && (
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#ef0715', marginBottom: 6 }}>
                      Model: {p.model}
                    </div>
                  )}
                  {p.description && (
                    <div style={{ fontSize: 12.5, color: '#6b7280', lineHeight: 1.5 }}>
                      {p.description}
                    </div>
                  )}
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                  padding: '12px 16px 14px',
                  borderTop: '1px solid #f3f4f6',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setViewImgIdx(0);
                    setViewTarget(p);
                  }}
                  title="View"
                  aria-label="View"
                  style={{
                    background: '#eff6ff',
                    border: 'none',
                    color: '#1d4ed8',
                    padding: '7px 11px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditForm(p)}
                  title="Edit"
                  aria-label="Edit"
                  style={{
                    background: '#f3f4f6',
                    border: 'none',
                    color: '#374151',
                    padding: '7px 11px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  title="Delete"
                  aria-label="Delete"
                  style={{
                    background: '#fef2f2',
                    border: 'none',
                    color: '#dc2626',
                    padding: '7px 11px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        );
      })()}

      {/* VIEW MODAL */}
      {viewTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setViewTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 820,
              maxHeight: 'calc(var(--screen-height) - 40px)',
              boxSizing: 'border-box',
              overflowY: 'auto',
              background: '#ffffff',
              borderRadius: 16,
              padding: 28,
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            <button
              type="button"
              onClick={() => setViewTarget(null)}
              aria-label="Close"
              title="Close"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 30,
                height: 30,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                background: '#ffffff',
                color: '#374151',
                fontSize: 18,
                lineHeight: 1,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ×
            </button>
            {viewTarget.category && (
              <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#ef0715', marginBottom: 6 }}>
                {viewTarget.category}
              </span>
            )}
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 600, color: '#111827' }}>{viewTarget.name}</h2>
            {viewTarget.model && (
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#ef0715', fontWeight: 500 }}>
                Model: {viewTarget.model}
              </p>
            )}
            {viewImages.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <img
                  src={viewImages[activeViewImgIdx].url}
                  alt={`${viewTarget.name} ${activeViewImgIdx + 1}`}
                  style={{ width: '100%', maxHeight: 240, objectFit: 'contain', background: '#f9fafb', borderRadius: 10, border: '1px solid #e5e7eb', padding: 6, display: 'block' }}
                />
                {viewImages.length > 1 && (
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                    {viewImages.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.url}
                        alt={`${viewTarget.name} ${idx + 1}`}
                        onClick={() => setViewImgIdx(idx)}
                        style={{ width: 110, height: 80, objectFit: 'contain', background: '#f9fafb', borderRadius: 10, border: idx === activeViewImgIdx ? '2px solid #ef0715' : '1px solid #e5e7eb', padding: 6, cursor: 'pointer' }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
            {viewTarget.description && (
              <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.6, color: '#374151', fontWeight: 500 }}>
                {viewTarget.description}
              </p>
            )}
            {viewTarget.specs && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {viewTarget.specs.split(',').map((s) => s.trim()).filter(Boolean).map((tag, i) => (
                  <span key={i} style={{ padding: '4px 10px', borderRadius: 8, background: '#f3f4f6', fontSize: 12, color: '#111827', border: '1px solid #e5e7eb' }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {viewTarget.detailed_description && (
              <div style={{ marginBottom: 20, fontSize: 13.5, lineHeight: 1.65, color: '#4b5563', whiteSpace: 'pre-line' }}>
                {viewTarget.detailed_description}
              </div>
            )}
            {viewTarget.spec_section && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 600, color: '#111827' }}>
                  {viewTarget.spec_section.sectionHeading || 'Specifications'}
                </h3>
                {(viewTarget.spec_section.tables && viewTarget.spec_section.tables.length > 0
                  ? viewTarget.spec_section.tables
                  : viewTarget.spec_section.columns && viewTarget.spec_section.rows
                    ? [{
                        tableTitle: '',
                        tableHeading: viewTarget.spec_section.tableHeading || '',
                        columns: viewTarget.spec_section.columns,
                        rows: viewTarget.spec_section.rows,
                        notes: viewTarget.spec_section.notes || '',
                      }]
                    : []
                ).map((tbl, ti) => (
                  <div key={ti} style={{ marginBottom: 14 }}>
                    {tbl.tableTitle && <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{tbl.tableTitle}</div>}
                    {tbl.tableHeading && <div style={{ fontSize: 11.5, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: 6 }}>{tbl.tableHeading}</div>}
                    <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: 10 }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                        <thead>
                          <tr style={{ background: '#f9fafb' }}>
                            {tbl.columns.map((col, ci) => (
                              <th key={ci} style={{ padding: '8px 10px', textAlign: 'left', borderBottom: '1px solid #e5e7eb', fontWeight: 600 }}>{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tbl.rows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td key={ci} style={{ padding: '8px 10px', borderBottom: ri < tbl.rows.length - 1 ? '1px solid #f3f4f6' : 'none', color: '#374151' }}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {tbl.notes && <p style={{ margin: '6px 0 0', fontSize: 12, color: '#6b7280' }}>{tbl.notes}</p>}
                  </div>
                ))}
              </div>
            )}
            {viewTarget.feature_section && Array.isArray(viewTarget.feature_section.cards) && viewTarget.feature_section.cards.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 600, color: '#111827' }}>
                  {viewTarget.feature_section.sectionHeading || "What's included"}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  {viewTarget.feature_section.cards.map((card, ci) => (
                    <div key={ci} style={{ padding: 14, borderRadius: 10, background: '#f9fafb', border: '1px solid #e5e7eb' }}>
                      {card.heading && <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8, color: '#111827' }}>{card.heading}</div>}
                      {Array.isArray(card.points) && card.points.length > 0 && (
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: '#4b5563', lineHeight: 1.6 }}>
                          {card.points.map((pt, pi) => (
                            <li key={pi}>{pt}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db', background: '#ffffff', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 420,
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600 }}>Delete Product</h2>
            <p style={{ margin: '0 0 18px', fontSize: 13.5, color: '#4b5563' }}>
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #d1d5db', background: '#ffffff', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProduct}
                style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsModule;
