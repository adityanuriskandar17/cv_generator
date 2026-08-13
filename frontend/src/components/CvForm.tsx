import { useCallback, useEffect } from 'react';
import { useFieldArray, useFormContext, Controller } from 'react-hook-form';
import type { CvFormValues, Experience } from '../types/cv';

const inputClass =
  'w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none';
const labelClass = 'block text-xs font-medium text-gray-600 mb-1';
const sectionClass = 'bg-white rounded-lg border border-gray-200 p-5';
const sectionTitleClass = 'text-sm font-semibold uppercase tracking-wide text-gray-500 mb-4';
const addButtonClass =
  'text-sm font-medium text-indigo-600 hover:text-indigo-800';
const removeButtonClass = 'text-xs text-red-500 hover:text-red-700';

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function BulletsField({ name }: { name: string }) {
  const { control } = useFormContext<CvFormValues>();
  return (
    <Controller
      name={name as never}
      control={control}
      render={({ field }) => (
        <textarea
          className={inputClass}
          rows={3}
          placeholder="Satu poin pencapaian per baris"
          value={(field.value as string[] | undefined)?.join('\n') ?? ''}
          onChange={(e) =>
            field.onChange(e.target.value.split('\n'))
          }
        />
      )}
    />
  );
}

function PersonalInfoSection() {
  const { register } = useFormContext<CvFormValues>();
  return (
    <section className={sectionClass}>
      <h2 className={sectionTitleClass}>Informasi Pribadi</h2>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Nama Lengkap">
          <input className={inputClass} {...register('fullName', { required: true })} />
        </Field>
        <Field label="Email">
          <input className={inputClass} type="email" {...register('email', { required: true })} />
        </Field>
        <Field label="Telepon">
          <input className={inputClass} {...register('phone')} />
        </Field>
        <Field label="Lokasi">
          <input className={inputClass} {...register('location')} />
        </Field>
        <Field label="LinkedIn">
          <input className={inputClass} {...register('linkedin')} />
        </Field>
        <Field label="GitHub">
          <input className={inputClass} placeholder="github.com/username" {...register('github')} />
        </Field>
        <Field label="Website / Portfolio">
          <input className={inputClass} {...register('website')} />
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Ringkasan Profesional">
          <textarea className={inputClass} rows={3} {...register('summary')} />
        </Field>
      </div>
    </section>
  );
}

function experienceSortKey(exp: Experience) {
  if (exp.current) return '9999-99';
  return exp.endDate || exp.startDate || '';
}

function compareExperienceRecency(a: Experience, b: Experience) {
  const keyA = experienceSortKey(a);
  const keyB = experienceSortKey(b);
  if (keyA !== keyB) return keyA < keyB ? 1 : -1;
  const startA = a.startDate || '';
  const startB = b.startDate || '';
  if (startA !== startB) return startA < startB ? 1 : -1;
  return 0;
}

function ExperienceSection() {
  const { register, control, getValues } = useFormContext<CvFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'experiences' });

  const reorderByRecency = useCallback(() => {
    const experiences = getValues('experiences');
    const targetOrder = experiences
      .map((_, index) => index)
      .sort((a, b) => compareExperienceRecency(experiences[a], experiences[b]));
    const positions = experiences.map((_, index) => index);
    targetOrder.forEach((originalIndex, targetPos) => {
      const currentPos = positions.indexOf(originalIndex);
      if (currentPos !== targetPos) {
        move(currentPos, targetPos);
        positions.splice(targetPos, 0, positions.splice(currentPos, 1)[0]);
      }
    });
  }, [getValues, move]);

  useEffect(() => {
    reorderByRecency();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className={sectionClass}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={sectionTitleClass + ' mb-0'}>Pengalaman Kerja</h2>
        <button
          type="button"
          className={addButtonClass}
          onClick={() =>
            append({
              company: '',
              position: '',
              location: '',
              startDate: '',
              endDate: '',
              current: false,
              bullets: [],
            })
          }
        >
          + Tambah
        </button>
      </div>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="border border-gray-100 rounded p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Posisi">
                <input className={inputClass} {...register(`experiences.${index}.position`, { required: true })} />
              </Field>
              <Field label="Perusahaan">
                <input className={inputClass} {...register(`experiences.${index}.company`, { required: true })} />
              </Field>
              <Field label="Lokasi">
                <input className={inputClass} {...register(`experiences.${index}.location`)} />
              </Field>
              <div className="flex gap-3">
                <Field label="Mulai">
                  <input
                    type="month"
                    className={inputClass}
                    {...register(`experiences.${index}.startDate`, { required: true })}
                    onBlur={(e) => {
                      register(`experiences.${index}.startDate`).onBlur(e);
                      reorderByRecency();
                    }}
                  />
                </Field>
                <Field label="Selesai">
                  <input
                    type="month"
                    className={inputClass}
                    {...register(`experiences.${index}.endDate`)}
                    onBlur={(e) => {
                      register(`experiences.${index}.endDate`).onBlur(e);
                      reorderByRecency();
                    }}
                  />
                </Field>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                {...register(`experiences.${index}.current`)}
                onChange={(e) => {
                  register(`experiences.${index}.current`).onChange(e);
                  reorderByRecency();
                }}
              />
              Masih bekerja di sini
            </label>
            <Field label="Deskripsi / Pencapaian">
              <BulletsField name={`experiences.${index}.bullets`} />
            </Field>
            <button type="button" className={removeButtonClass} onClick={() => remove(index)}>
              Hapus
            </button>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-gray-400">Belum ada pengalaman kerja.</p>}
      </div>
    </section>
  );
}

function EducationSection() {
  const { register, control } = useFormContext<CvFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'educations' });

  return (
    <section className={sectionClass}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={sectionTitleClass + ' mb-0'}>Pendidikan</h2>
        <button
          type="button"
          className={addButtonClass}
          onClick={() =>
            append({ institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', gpa: '' })
          }
        >
          + Tambah
        </button>
      </div>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="border border-gray-100 rounded p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Institusi">
                <input className={inputClass} {...register(`educations.${index}.institution`, { required: true })} />
              </Field>
              <Field label="Gelar">
                <input className={inputClass} {...register(`educations.${index}.degree`, { required: true })} />
              </Field>
              <Field label="Bidang Studi">
                <input className={inputClass} {...register(`educations.${index}.fieldOfStudy`)} />
              </Field>
              <Field label="GPA">
                <input className={inputClass} {...register(`educations.${index}.gpa`)} />
              </Field>
              <Field label="Mulai">
                <input type="month" className={inputClass} {...register(`educations.${index}.startDate`)} />
              </Field>
              <Field label="Selesai">
                <input type="month" className={inputClass} {...register(`educations.${index}.endDate`)} />
              </Field>
            </div>
            <button type="button" className={removeButtonClass} onClick={() => remove(index)}>
              Hapus
            </button>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-gray-400">Belum ada riwayat pendidikan.</p>}
      </div>
    </section>
  );
}

function SkillsSection() {
  const { register, control } = useFormContext<CvFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'skills' });

  return (
    <section className={sectionClass}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={sectionTitleClass + ' mb-0'}>Keahlian</h2>
        <button type="button" className={addButtonClass} onClick={() => append({ name: '', category: '' })}>
          + Tambah
        </button>
      </div>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-2 items-end">
            <Field label="Keahlian">
              <input className={inputClass} {...register(`skills.${index}.name`, { required: true })} />
            </Field>
            <Field label="Kategori (opsional)">
              <input className={inputClass} {...register(`skills.${index}.category`)} />
            </Field>
            <button type="button" className={removeButtonClass} onClick={() => remove(index)}>
              Hapus
            </button>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-gray-400">Belum ada keahlian.</p>}
      </div>
    </section>
  );
}

function CertificationsSection() {
  const { register, control } = useFormContext<CvFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'certifications' });

  return (
    <section className={sectionClass}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={sectionTitleClass + ' mb-0'}>Sertifikasi</h2>
        <button type="button" className={addButtonClass} onClick={() => append({ name: '', issuer: '', date: '' })}>
          + Tambah
        </button>
      </div>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-2 items-end">
            <Field label="Nama Sertifikasi">
              <input className={inputClass} {...register(`certifications.${index}.name`, { required: true })} />
            </Field>
            <Field label="Penerbit">
              <input className={inputClass} {...register(`certifications.${index}.issuer`)} />
            </Field>
            <Field label="Tanggal">
              <input className={inputClass} {...register(`certifications.${index}.date`)} />
            </Field>
            <button type="button" className={removeButtonClass} onClick={() => remove(index)}>
              Hapus
            </button>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-gray-400">Belum ada sertifikasi.</p>}
      </div>
    </section>
  );
}

function LanguagesSection() {
  const { register, control } = useFormContext<CvFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'languages' });

  return (
    <section className={sectionClass}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={sectionTitleClass + ' mb-0'}>Bahasa</h2>
        <button type="button" className={addButtonClass} onClick={() => append({ name: '', proficiency: '' })}>
          + Tambah
        </button>
      </div>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-2 items-end">
            <Field label="Bahasa">
              <input className={inputClass} {...register(`languages.${index}.name`, { required: true })} />
            </Field>
            <Field label="Tingkat">
              <input className={inputClass} {...register(`languages.${index}.proficiency`)} />
            </Field>
            <button type="button" className={removeButtonClass} onClick={() => remove(index)}>
              Hapus
            </button>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-gray-400">Belum ada bahasa.</p>}
      </div>
    </section>
  );
}

function ProjectsSection() {
  const { register, control } = useFormContext<CvFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'projects' });

  return (
    <section className={sectionClass}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={sectionTitleClass + ' mb-0'}>Proyek</h2>
        <button
          type="button"
          className={addButtonClass}
          onClick={() => append({ name: '', description: '', link: '', techStack: '', bullets: [] })}
        >
          + Tambah
        </button>
      </div>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="border border-gray-100 rounded p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nama Proyek">
                <input className={inputClass} {...register(`projects.${index}.name`, { required: true })} />
              </Field>
              <Field label="Link">
                <input className={inputClass} {...register(`projects.${index}.link`)} />
              </Field>
            </div>
            <Field label="Deskripsi Singkat">
              <input className={inputClass} {...register(`projects.${index}.description`)} />
            </Field>
            <Field label="Tech Stack (cth: React, Node.js, PostgreSQL)">
              <input className={inputClass} {...register(`projects.${index}.techStack`)} />
            </Field>
            <Field label="Detail / Pencapaian">
              <BulletsField name={`projects.${index}.bullets`} />
            </Field>
            <button type="button" className={removeButtonClass} onClick={() => remove(index)}>
              Hapus
            </button>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-gray-400">Belum ada proyek.</p>}
      </div>
    </section>
  );
}

export function CvForm() {
  return (
    <div className="space-y-5">
      <PersonalInfoSection />
      <ExperienceSection />
      <EducationSection />
      <SkillsSection />
      <ProjectsSection />
      <CertificationsSection />
      <LanguagesSection />
    </div>
  );
}
