import { Controller, Delete, Param, Post, Req } from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { join, dirname } from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { MultipartFile } from '@fastify/multipart';
import { existsSync, unlink, unlinkSync } from 'fs';

@Controller('upload')
export class UploadController {
  @Post('file')
  async uploadFile(@Req() req: FastifyRequest) {
    const parts = req.parts();
    for await (const part of parts) {
      if ((part as MultipartFile).filename) {
        const filePart = part as MultipartFile;

        const chunks: Buffer[] = [];
        for await (const chunk of filePart.file) {
          chunks.push(chunk);
        }

        const buffer = Buffer.concat(chunks);
        const uploadsDir = join(process.cwd(), 'uploads');

        // Eğer klasör yoksa oluştur
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true });
        }

        const filePath = join(uploadsDir, filePart.filename);
        await writeFile(filePath, buffer);
        const imageUrl = `http://localhost:3000/uploads/${filePart.filename}`;
        return {
          message: 'Dosya başarıyla yüklendi',
          filename: filePart.filename,
          url: imageUrl,
        };
      }
    }

    return { message: 'Hiçbir dosya alınamadı.' };
  }


  @Delete('file/:filename')
  async deleteFile(@Param('filename') filename: string) {
    const uploadsDir = join(process.cwd(), 'uploads');
    const filePath = join(uploadsDir, filename);

    if (!existsSync(filePath)) {
      return {
        message: 'Dosya bulunamadı.',
        filename,
      };
    }

    try {
      await unlinkSync(filePath);
      return {
        message: 'Dosya başarıyla silindi.',
        filename,
      };
    } catch (error) {
      return {
        message: 'Dosya silinirken hata oluştu.',
        error: error.message,
      };
    }
  }
}
