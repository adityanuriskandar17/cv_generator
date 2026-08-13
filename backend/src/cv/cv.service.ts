import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertCvDto } from './dto/cv.dto';

const include = {
  experiences: { orderBy: { order: 'asc' as const } },
  educations: { orderBy: { order: 'asc' as const } },
  skills: { orderBy: { order: 'asc' as const } },
  certifications: { orderBy: { order: 'asc' as const } },
  languages: { orderBy: { order: 'asc' as const } },
  projects: { orderBy: { order: 'asc' as const } },
};

@Injectable()
export class CvService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.cv.findMany({
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, fullName: true, updatedAt: true, createdAt: true },
    });
  }

  async findOne(id: string) {
    const cv = await this.prisma.cv.findUnique({ where: { id }, include });
    if (!cv) throw new NotFoundException(`CV ${id} not found`);
    return cv;
  }

  create(dto: UpsertCvDto) {
    return this.prisma.cv.create({
      data: {
        title: dto.title ?? 'My CV',
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        location: dto.location,
        linkedin: dto.linkedin,
        github: dto.github,
        website: dto.website,
        summary: dto.summary,
        experiences: { create: dto.experiences?.map(withoutId) ?? [] },
        educations: { create: dto.educations?.map(withoutId) ?? [] },
        skills: { create: dto.skills?.map(withoutId) ?? [] },
        certifications: { create: dto.certifications?.map(withoutId) ?? [] },
        languages: { create: dto.languages?.map(withoutId) ?? [] },
        projects: { create: dto.projects?.map(withoutId) ?? [] },
      },
      include,
    });
  }

  async update(id: string, dto: UpsertCvDto) {
    await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      await Promise.all([
        tx.experience.deleteMany({ where: { cvId: id } }),
        tx.education.deleteMany({ where: { cvId: id } }),
        tx.skill.deleteMany({ where: { cvId: id } }),
        tx.certification.deleteMany({ where: { cvId: id } }),
        tx.language.deleteMany({ where: { cvId: id } }),
        tx.project.deleteMany({ where: { cvId: id } }),
      ]);

      return tx.cv.update({
        where: { id },
        data: {
          title: dto.title ?? 'My CV',
          fullName: dto.fullName,
          email: dto.email,
          phone: dto.phone,
          location: dto.location,
          linkedin: dto.linkedin,
        github: dto.github,
          website: dto.website,
          summary: dto.summary,
          experiences: { create: dto.experiences?.map(withoutId) ?? [] },
          educations: { create: dto.educations?.map(withoutId) ?? [] },
          skills: { create: dto.skills?.map(withoutId) ?? [] },
          certifications: { create: dto.certifications?.map(withoutId) ?? [] },
          languages: { create: dto.languages?.map(withoutId) ?? [] },
          projects: { create: dto.projects?.map(withoutId) ?? [] },
        },
        include,
      });
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.cv.delete({ where: { id } });
    return { id };
  }
}

function withoutId<T extends { id?: string }>(item: T): Omit<T, 'id'> {
  const { id, ...rest } = item;
  return rest;
}
