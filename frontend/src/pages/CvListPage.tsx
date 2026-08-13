import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteCv, downloadCvPdf, getCv, listCvs, updateCv } from '../api/cv';
import { CvPreview } from '../components/CvPreview';
import type { CvRecord } from '../types/cv';

interface CvSummary {
  id: string;
  title: string;
  fullName: string;
  updatedAt: string;
}

export function CvListPage() {
  const navigate = useNavigate();
  const [cvs, setCvs] = useState<CvSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const cancelRenameRef = useRef(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<CvRecord | null>(null);

  useEffect(() => {
    loadCvs();
  }, []);

  const loadCvs = async () => {
    setIsLoading(true);
    try {
      const data = await listCvs();
      setCvs(data);
      setError('');
    } catch (err) {
      setError('Gagal memuat daftar CV.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const startRename = (cv: CvSummary) => {
    setRenamingId(cv.id);
    setRenameValue(cv.title);
  };

  const commitRename = async (id: string) => {
    if (cancelRenameRef.current) {
      cancelRenameRef.current = false;
      return;
    }
    setRenamingId(null);
    const trimmed = renameValue.trim();
    const original = cvs.find((cv) => cv.id === id);
    if (!original || !trimmed || trimmed === original.title) return;

    setCvs((prev) => prev.map((cv) => (cv.id === id ? { ...cv, title: trimmed } : cv)));
    try {
      const full = await getCv(id);
      await updateCv(id, { ...full, title: trimmed });
    } catch (err) {
      setError('Gagal mengganti nama CV.');
      console.error(err);
      loadCvs();
    }
  };

  const onDelete = async (id: string) => {
    if (!window.confirm('Hapus CV ini?')) return;
    try {
      await deleteCv(id);
      setCvs((prev) => prev.filter((cv) => cv.id !== id));
    } catch (err) {
      setError('Gagal menghapus CV.');
      console.error(err);
    }
  };

  const onDownload = async (cv: CvSummary) => {
    setDownloadingId(cv.id);
    try {
      const filename = `${(cv.title || cv.fullName || 'CV').replace(/[^a-z0-9]+/gi, '_')}.pdf`;
      await downloadCvPdf(cv.id, filename);
    } catch (err) {
      setError('Gagal membuat PDF.');
      console.error(err);
    } finally {
      setDownloadingId(null);
    }
  };

  const openPreview = async (id: string) => {
    setIsPreviewOpen(true);
    setPreviewData(null);
    try {
      const data = await getCv(id);
      setPreviewData(data);
    } catch (err) {
      setError('Gagal memuat pratinjau CV.');
      console.error(err);
      setIsPreviewOpen(false);
    }
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setPreviewData(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-lg font-semibold text-gray-800">CV Generator ATS</h1>
        <button
          type="button"
          onClick={() => navigate('/cv/new')}
          className="px-4 py-2 text-sm font-medium rounded bg-indigo-600 text-white hover:bg-indigo-500"
        >
          + Buat CV Baru
        </button>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

        {isLoading ? (
          <p className="text-sm text-gray-400">Memuat daftar CV...</p>
        ) : cvs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-sm text-gray-500 mb-4">Belum ada CV yang dibuat.</p>
            <button
              type="button"
              onClick={() => navigate('/cv/new')}
              className="px-4 py-2 text-sm font-medium rounded bg-indigo-600 text-white hover:bg-indigo-500"
            >
              + Buat CV Baru
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cvs.map((cv) => (
              <div
                key={cv.id}
                onClick={() => renamingId !== cv.id && openPreview(cv.id)}
                className="bg-white rounded-lg border border-gray-200 p-4 cursor-pointer hover:border-indigo-300 hover:shadow-sm transition"
              >
                {renamingId === cv.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => commitRename(cv.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.currentTarget.blur();
                      if (e.key === 'Escape') {
                        cancelRenameRef.current = true;
                        setRenamingId(null);
                      }
                    }}
                    className="w-full font-semibold text-gray-800 border border-indigo-300 rounded px-1.5 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  />
                ) : (
                  <h2 className="font-semibold text-gray-800 truncate">{cv.title || 'Tanpa Judul'}</h2>
                )}
                <p className="text-sm text-gray-500 truncate">{cv.fullName}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Diperbarui {new Date(cv.updatedAt).toLocaleDateString('id-ID')}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/cv/${cv.id}`);
                    }}
                    className="text-xs text-gray-600 hover:text-gray-900"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload(cv);
                    }}
                    disabled={downloadingId === cv.id}
                    className="text-xs text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                  >
                    {downloadingId === cv.id ? 'Mengunduh...' : 'Unduh PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startRename(cv);
                    }}
                    className="text-xs text-indigo-600 hover:text-indigo-800"
                  >
                    Ganti Nama
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(cv.id);
                    }}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {isPreviewOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50"
          onClick={closePreview}
        >
          <div
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 sticky top-0 bg-white">
              <h3 className="font-semibold text-gray-800 truncate">
                {previewData?.title || 'Pratinjau CV'}
              </h3>
              <div className="flex items-center gap-3 shrink-0">
                {previewData && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate(`/cv/${previewData.id}`)}
                      className="text-sm text-gray-600 hover:text-gray-900"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownload(previewData)}
                      disabled={downloadingId === previewData.id}
                      className="text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                    >
                      {downloadingId === previewData.id ? 'Mengunduh...' : 'Unduh PDF'}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={closePreview}
                  className="text-gray-400 hover:text-gray-700 text-xl leading-none"
                >
                  &times;
                </button>
              </div>
            </div>
            <div className="p-4">
              {previewData ? (
                <CvPreview data={previewData} />
              ) : (
                <p className="text-sm text-gray-400 py-16 text-center">Memuat pratinjau...</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
