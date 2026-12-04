import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Building2, Calendar, Tag, User } from 'lucide-react';
import { useFetch } from '../../../shared/hooks/use_fetch';
import {
  categoryBadgeLabel,
  getFinding,
  getFindingPhotos,
  statusLabel,
} from '../api/findings_api';
import {
  getFindingCategories,
  type FindingCategoryItem,
} from '../../system_configuration/api/system_config_api';
import { getCategoryColor } from '../../system_configuration/utils/color_storage';
import FindingPhotoView from './finding_photo';
import { formatDisplayDate } from '../../../shared/utils/date_utils';

const normalizeCategoryKey = (value?: string | null) =>
  (value ?? '').toLowerCase().replace(/[\s_-]/g, '');

export default function FindingDetailPage() {
  const { id = '' } = useParams();
  const finding = useFetch(() => getFinding(id), [id]);
  const photos = useFetch(() => getFindingPhotos(id), [id]);
  const categoriesFetch = useFetch(
    () => getFindingCategories().catch(() => [] as FindingCategoryItem[]),
    []
  );

  const data = finding.data;
  const photoList = photos.data ?? [];

  const rawCategory = data ? data.categoryName || data.category || '' : '';
  const categoryDisplay = rawCategory ? (categoryBadgeLabel[rawCategory] ?? rawCategory) : '-';
  const matchedCategory = data
    ? (categoriesFetch.data ?? []).find((cat) => {
        if (data.categoryId && cat.id === data.categoryId) return true;
        const catKey = normalizeCategoryKey(cat.name);
        return (
          catKey === normalizeCategoryKey(rawCategory) ||
          catKey === normalizeCategoryKey(categoryDisplay)
        );
      })
    : undefined;
  const backendHex = matchedCategory?.hexaCode?.trim();
  const categoryColor = data
    ? backendHex && /^#[0-9A-Fa-f]{6}$/.test(backendHex) && backendHex !== '#808080'
      ? backendHex
      : getCategoryColor(
          matchedCategory?.id ?? data.categoryId ?? '',
          categoryDisplay !== '-' ? categoryDisplay : rawCategory
        )
    : '#2563EB';

  return (
    <div className="max-w-full m-0 text-left">
      <Link to="/findings" className="inline-flex items-center gap-[8px] text-[#64748b] text-[14px] font-semibold no-underline mb-[24px] transition-colors duration-200 hover:text-[#0f2c52]">
        <ArrowLeft size={18} /> Back to Findings
      </Link>
      <h1 className="text-[28px] font-bold text-[#0f2c52] !m-0 !mb-6">Findings Detail</h1>

      {finding.loading && <p className="text-slate-500">Loading finding...</p>}
      {finding.error && <p className="text-red-600">{finding.error}</p>}

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_340px] gap-[32px] items-start max-w-full min-w-0">
          <div className="flex flex-col gap-[24px] min-w-0 max-w-full">
            <section className="bg-white border border-[#e2e8f0] rounded-[12px] p-[24px] sm:p-[32px] min-w-0 max-w-full overflow-hidden">
              <div className="mb-[14px]">
                <span
                  className="inline-flex items-center gap-[8px] px-[12px] py-[5px] rounded-full text-[12px] font-bold border"
                  style={{
                    color: categoryColor,
                    backgroundColor: `${categoryColor}14`,
                    borderColor: `${categoryColor}33`,
                  }}
                >
                  <span
                    className="w-[8px] h-[8px] rounded-full shrink-0"
                    style={{ backgroundColor: categoryColor }}
                  />
                  {categoryDisplay}
                </span>
              </div>
              <h2 className="text-[24px] text-[#0f2c52] m-0 mb-[24px] leading-[1.3] font-bold break-words [overflow-wrap:anywhere] [word-break:break-word]">{data.title}</h2>
              <span className="block text-[12px] font-bold text-[#64748b] uppercase tracking-[0.5px] mb-[8px]">Description</span>
              <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-[8px] p-[20px] text-[14.5px] text-[#1e293b] leading-[1.6] break-words [overflow-wrap:anywhere] [word-break:break-word] whitespace-pre-wrap">{data.description || '-'}</div>
            </section>

            <section className="bg-white border border-[#e2e8f0] rounded-[12px] p-[24px] sm:p-[32px] min-w-0 max-w-full overflow-hidden">
              <div className="flex justify-between items-center mb-[24px]">
                <h2 className="text-[14px] font-bold text-[#0f2c52] m-0 uppercase tracking-[0.5px]">EVIDENCE PHOTOS</h2>
                <span className="bg-[#f1f5f9] text-[#475569] p-[4px_12px] rounded-[16px] text-[13px] font-semibold shrink-0">
                  {photoList.length} {photoList.length === 1 ? 'photo' : 'photos'}
                </span>
              </div>
              {photos.error && <p className="text-[#dc2626] text-[13px] mt-[4px]">{photos.error}</p>}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[16px]">
                {photoList.map((photo) => (
                  <FindingPhotoView
                    key={photo.id}
                    url={photo.url}
                    alt={photo.fileName ?? 'Evidence photo'}
                  />
                ))}
              </div>
            </section>
          </div>

          <aside className="bg-white border border-[#e2e8f0] rounded-[12px] p-[24px] sm:p-[32px] flex flex-col gap-[24px] min-w-0 max-w-full overflow-hidden">
            <h2 className="text-[14px] font-bold text-[#0f2c52] m-0 uppercase tracking-[0.5px] border-b border-[#e2e8f0] pb-[16px]">AUDIT METADATA</h2>
            <div className="flex items-start gap-[16px] min-w-0">
              <span className="bg-[#f8fafc] text-[#64748b] w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0">
                <User size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold text-[#64748b] uppercase tracking-[0.5px] mb-[8px]">Reporter</span>
                <p className="m-0 text-[15px] text-[#0f2c52] font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">{data.reporterName || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-[16px] min-w-0">
              <span className="bg-[#f8fafc] text-[#64748b] w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0">
                <Building2 size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold text-[#64748b] uppercase tracking-[0.5px] mb-[8px]">Dept</span>
                <p className="m-0 text-[15px] text-[#0f2c52] font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">{data.department || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-[16px] min-w-0">
              <span className="bg-[#f8fafc] text-[#64748b] w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0">
                <BookOpen size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold text-[#64748b] uppercase tracking-[0.5px] mb-[8px]">Clause Reference</span>
                <p className="m-0 text-[15px] text-[#0f2c52] font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">
                  {data.clauseRef || '-'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-[16px] min-w-0">
              <span className="bg-[#f8fafc] text-[#64748b] w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0">
                <Tag size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold text-[#64748b] uppercase tracking-[0.5px] mb-[8px]">Status</span>
                <p className="m-0 text-[15px] text-[#0f2c52] font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">
                  {statusLabel[data.status] ?? data.status}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-[16px] min-w-0">
              <span className="bg-[#f8fafc] text-[#64748b] w-[40px] h-[40px] rounded-[10px] flex items-center justify-center shrink-0">
                <Calendar size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold text-[#64748b] uppercase tracking-[0.5px] mb-[8px]">Date</span>
                <p className="m-0 text-[15px] text-[#0f2c52] font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">{formatDisplayDate(data.foundAt ?? data.createdAt)}</p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}