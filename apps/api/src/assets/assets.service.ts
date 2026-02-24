import { Injectable } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class AssetsService {
  private readonly s3 = new S3Client({
    region: process.env.AWS_REGION ?? 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? 'replace_me',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? 'replace_me',
    },
  });

  async createUploadUrl(key: string, contentType: string) {
    const bucket = process.env.AWS_S3_BUCKET ?? 'rtw-assets';

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      ACL: 'public-read',
    });

    const uploadUrl = await getSignedUrl(this.s3, command, { expiresIn: 60 * 10 });
    const publicUrl = `https://${bucket}.s3.amazonaws.com/${key}`;

    return { uploadUrl, publicUrl };
  }
}
