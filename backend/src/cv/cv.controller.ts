import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CvService } from './cv.service';
import { UpsertCvDto } from './dto/cv.dto';
import { PdfService } from '../pdf/pdf.service';
import { renderCvHtml } from '../pdf/cv-template';

@Controller('api/cv')
export class CvController {
  constructor(
    private readonly cvService: CvService,
    private readonly pdfService: PdfService,
  ) {}

  @Get()
  findAll() {
    return this.cvService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cvService.findOne(id);
  }

  @Post()
  create(@Body() dto: UpsertCvDto) {
    return this.cvService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpsertCvDto) {
    return this.cvService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cvService.remove(id);
  }

  @Get(':id/pdf')
  async downloadPdf(@Param('id') id: string, @Res() res: Response) {
    const cv = await this.cvService.findOne(id);
    const html = renderCvHtml(cv);
    const pdf = await this.pdfService.renderPdf(html);
    const filename = `${cv.fullName.replace(/[^a-z0-9]+/gi, '_')}_CV.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdf.length,
    });
    res.end(pdf);
  }
}
