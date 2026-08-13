import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import type { CvFormValues } from '../types/cv';
import { emptyCv } from '../types/cv';
import { CvForm } from '../components/CvForm';
import { CvPreview } from '../components/CvPreview';
import { createCv, downloadCvPdf, getCv, updateCv } from '../api/cv';

export function CvEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const methods = useForm<CvFormValues>({ defaultValues: emptyCv });
  const { handleSubmit, watch, reset, register } = methods;
  const [cvId, setCvId] = useState<string | null>(isNew ? null : id!);
  const [status, setStatus] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLoading, setIsLoading] = useState(!isNew);

  useEffect(() => {
    if (isNew) {
      reset(emptyCv);
      setCvId(null);
      return;
    }
    setIsLoading(true);
    getCv(id!)
      .then((cv) => {
        setCvId(cv.id);
        reset(cv);
      })
      .catch(() => navigate('/', { replace: true }))
      .finally(() => setIsLoading(false));
  }, [id, isNew, reset, navigate]);

  const values = watch();

  const onSave = handleSubmit(async (formValues) => {
    setIsSaving(true);
    setStatus('');
    try {
      const saved = cvId ? await updateCv(cvId, formValues) : await createCv(formValues);
      setCvId(saved.id);
      setStatus('CV berhasil disimpan.');
      if (!cvId) navigate(`/cv/${saved.id}`, { replace: true });
    } catch (err) {
      setStatus('Gagal menyimpan CV. Coba lagi.');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  });

  const onDownload = async () => {
    if (!cvId) {
      setStatus('Simpan CV terlebih dahulu sebelum mengunduh PDF.');
      return;
    }
    setIsDownloading(true);
    try {
      const filename = `${(values.title || values.fullName || 'CV').replace(/[^a-z0-9]+/gi, '_')}.pdf`;
      await downloadCvPdf(cvId, filename);
    } catch (err) {
      setStatus('Gagal membuat PDF. Coba lagi.');
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-sm text-gray-400">
        Memuat CV...
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-sm text-gray-500 hover:text-gray-800"
            >
              ← Daftar CV
            </button>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wide text-gray-400">CV Generator ATS</span>
              <input
                className="text-lg font-semibold text-gray-800 bg-transparent border-none px-0 py-0 focus:outline-none focus:ring-0 w-64"
                placeholder="Judul CV"
                {...register('title')}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            {status && <span className="text-sm text-gray-500">{status}</span>}
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="px-4 py-2 text-sm font-medium rounded bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan CV'}
            </button>
            <button
              type="button"
              onClick={onDownload}
              disabled={isDownloading}
              className="px-4 py-2 text-sm font-medium rounded bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isDownloading ? 'Membuat PDF...' : 'Unduh PDF'}
            </button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 max-w-7xl mx-auto">
          <form onSubmit={(e) => e.preventDefault()}>
            <CvForm />
          </form>
          <div className="lg:sticky lg:top-20 self-start">
            <div className="shadow-lg rounded overflow-hidden border border-gray-200">
              <CvPreview data={values} />
            </div>
          </div>
        </main>
      </div>
    </FormProvider>
  );
}
