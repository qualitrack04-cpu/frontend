import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useFetch } from '../../../shared/hooks/use_fetch';
import { categoryBadgeLabel, getFindings } from '../api/findings_api';
import { getFindingCategories, type FindingCategoryItem } from '../../system_configuration/api/system_config_api';
import { getCategoryColor } from '../../system_configuration/utils/color_storage';
import FindingCard from './finding_card';

function categoryRank(name: string): number {
  const key = name.toLowerCase().replace(/[\s_-]/g, '');
  if (key === 'majornc') return 0;
  if (key === 'minornc') return 1;
  return 2;
}

function resolveCategoryColor(cat: Pick<FindingCategoryItem, 'id' | 'name' | 'hexaCode'>): string {
  if (cat.hexaCode && cat.hexaCode.trim()) return cat.hexaCode.trim();
  const key = (cat.name || '').toLowerCase().replace(/[\s_-]/g, '');
  if (key.includes('major')) return '#EF4444';
  if (key.includes('minor')) return '#4D80FF';
  if (key.includes('ofi') || key.includes('observation')) return '#3B82F6';
  return getCategoryColor(cat.id, cat.name);
}

export default function FindingsPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const { data, loading, error } = useFetch(async () => {
    const [findings, rawCategories] = await Promise.all([
      getFindings(),
      getFindingCategories().catch(() => [] as FindingCategoryItem[]),
    ]);

    const activeCategories = (Array.isArray(rawCategories) ? rawCategories : [])
      .filter((c) => c.isActive !== false)
      .sort((a, b) => {
        const r = categoryRank(a.name) - categoryRank(b.name);
        return r !== 0 ? r : a.name.localeCompare(b.name);
      });

    const colorMap: Record<string, string> = {};
    for (const cat of activeCategories) {
      const color = resolveCategoryColor(cat);
      if (cat.name) {
        const key = cat.name.toLowerCase().replace(/[\s_-]/g, '');
        colorMap[key] = color;
        colorMap[cat.name.toLowerCase()] = color;
      }
      if (cat.id) {
        colorMap[cat.id] = color;
      }
    }

    return {
      findings: findings || [],
      categories: activeCategories,
      colorMap,
    };
  }, []);

  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);
  const colorMap = data?.colorMap || {};

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  );

  const findingsList = useMemo(() => {
    const list = data?.findings || [];
    const filtered = !selectedCategory
      ? list
      : list.filter((f) => {
          if (f.categoryId && selectedCategory.id) {
            return f.categoryId === selectedCategory.id;
          }
          const fCat = (f.categoryName || f.category || '').trim().toLowerCase();
          return fCat === selectedCategory.name.trim().toLowerCase();
        });

    return [...filtered].sort((a, b) => {
      const aName = a.categoryName || a.category || '';
      const bName = b.categoryName || b.category || '';
      const r = categoryRank(aName) - categoryRank(bName);
      return r !== 0 ? r : aName.localeCompare(bName);
    });
  }, [data?.findings, selectedCategory]);

  return (
    <div className="max-w-full m-0 text-left">
      <div className="flex justify-between items-center mb-[16px] flex-wrap gap-[12px]">
        <h1 className="text-[28px] font-bold text-[#0f2c52] !m-0">Findings</h1>
        <Link to="/findings/new" className="flex items-center gap-[8px] bg-[#0f2c52] text-white px-[16px] py-[10px] rounded-[8px] no-underline text-[14px] font-semibold hover:bg-[#0c2444]">
          <Plus size={18} /> New Findings
        </Link>
      </div>

      {/* Dynamic Category Filter Chips (aligned with Mobile & Backend System Configuration) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-[24px]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategoryId(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-[13px] cursor-pointer transition-all"
            style={{
              backgroundColor: selectedCategory === null ? '#EFF6FF' : '#FFFFFF',
              border: selectedCategory === null ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
              color: selectedCategory === null ? '#2563EB' : '#64748B',
              fontWeight: selectedCategory === null ? 600 : 500,
            }}
          >
            All
          </button>

          {categories.map((cat) => {
            const selected = selectedCategory?.id === cat.id;
            const color = resolveCategoryColor(cat);
            const label = categoryBadgeLabel[cat.name] ?? cat.name;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-[13px] cursor-pointer transition-all"
                style={{
                  backgroundColor: selected ? `${color}14` : '#FFFFFF',
                  border: selected ? `1.5px solid ${color}` : '1px solid #E2E8F0',
                  color: selected ? color : '#64748B',
                  fontWeight: selected ? 600 : 500,
                }}
              >
                <span
                  className="w-[7px] h-[7px] rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {!loading && !error && (
          <span className="text-[13px] font-medium text-slate-500">
            Showing {findingsList.length} {findingsList.length === 1 ? 'finding' : 'findings'}
          </span>
        )}
      </div>

      {loading && <p className="text-slate-500">Loading findings...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && findingsList.length === 0 && (
        <p className="text-slate-500">
          {!selectedCategory
            ? 'No findings yet. Add one via New FINDINGS button.'
            : `No ${categoryBadgeLabel[selectedCategory.name] ?? selectedCategory.name} findings found.`}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] min-w-0 max-w-full items-stretch">
        {findingsList.map((finding) => (
          <FindingCard key={finding.id} finding={finding} categoryColors={colorMap} />
        ))}
      </div>
    </div>
  );
}