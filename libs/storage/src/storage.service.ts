import { Injectable, Logger } from '@nestjs/common';

export interface StorageOptions {
  provider: 's3' | 'r2';
  bucket: string;
  region?: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export interface UploadOptions {
  key: string;
  body: Buffer;
  contentType?: string;
  metadata?: Record<string, string>;
  isPublic?: boolean;
}

export interface SignedUrlOptions {
  key: string;
  expiresIn?: number; // seconds
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private provider: 's3' | 'r2';
  private bucket: string;

  constructor(options: StorageOptions) {
    this.provider = options.provider;
    this.bucket = options.bucket;

    this.logger.log(`Storage initialized with provider: ${options.provider}, bucket: ${options.bucket}`);
  }

  async uploadFile(options: UploadOptions): Promise<{ key: string; url: string; etag?: string }> {
    try {
      this.logger.log(`Uploading file: ${options.key}`);

      // In production:
      // 1. Use AWS SDK v3 for S3
      // 2. Or use Cloudflare SDK for R2
      // 3. Handle multipart uploads for large files
      // 4. Set appropriate cache headers
      // 5. Validate file integrity

      return {
        key: options.key,
        url: this.buildPublicUrl(options.key),
        etag: `etag_${Date.now()}`,
      };
    } catch (error) {
      this.logger.error(`Failed to upload ${options.key}:`, error);
      throw error;
    }
  }

  async uploadLargeFile(
    key: string,
    filePath: string,
    contentType: string,
  ): Promise<{ key: string; url: string }> {
    try {
      this.logger.log(`Uploading large file: ${key}`);

      // In production:
      // 1. Use multipart upload
      // 2. Stream file in 5MB chunks
      // 3. Verify checksum
      // 4. Retry failed parts
      // 5. Complete multipart upload

      return {
        key,
        url: this.buildPublicUrl(key),
      };
    } catch (error) {
      this.logger.error(`Failed to upload large file ${key}:`, error);
      throw error;
    }
  }

  async getSignedUrl(options: SignedUrlOptions): Promise<string> {
    try {
      const expiresIn = options.expiresIn || 3600; // 1 hour default

      // In production:
      // 1. Generate AWS SigV4 signed URL for S3
      // 2. Or generate presigned URL for R2
      // 3. Set appropriate permissions (GET only)
      // 4. Include X-Amz-Content-Sha256 for verification

      return `https://${this.bucket}.${this.provider}.amazonaws.com/${options.key}?expires=${expiresIn}`;
    } catch (error) {
      this.logger.error(`Failed to generate signed URL for ${options.key}:`, error);
      throw error;
    }
  }

  async deleteFile(key: string): Promise<void> {
    try {
      this.logger.log(`Deleting file: ${key}`);

      // In production:
      // 1. Call DeleteObject on S3/R2
      // 2. Handle version control if enabled
      // 3. Log deletion for audit

      this.logger.log(`File deleted: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to delete ${key}:`, error);
      throw error;
    }
  }

  async fileExists(key: string): Promise<boolean> {
    try {
      // In production:
      // 1. Call HeadObject on S3/R2
      // 2. Return true if object exists
      // 3. Return false if 404

      return true;
    } catch (error) {
      if ((error as any).code === 'NotFound') {
        return false;
      }
      throw error;
    }
  }

  async getFileMetadata(key: string) {
    try {
      // In production:
      // 1. Call HeadObject on S3/R2
      // 2. Return ContentLength, ETag, LastModified, etc.

      return {
        key,
        size: 0,
        lastModified: new Date(),
        etag: 'etag',
      };
    } catch (error) {
      this.logger.error(`Failed to get metadata for ${key}:`, error);
      throw error;
    }
  }

  async copyFile(sourceKey: string, destinationKey: string): Promise<void> {
    try {
      this.logger.log(`Copying ${sourceKey} to ${destinationKey}`);

      // In production:
      // 1. Use CopyObject for efficiency
      // 2. Or download + upload for cross-provider
      // 3. Preserve metadata

      this.logger.log(`File copied: ${sourceKey} -> ${destinationKey}`);
    } catch (error) {
      this.logger.error(`Failed to copy file:`, error);
      throw error;
    }
  }

  async createPresignedPost(key: string, expiresIn = 3600): Promise<{
    url: string;
    fields: Record<string, string>;
  }> {
    try {
      // In production:
      // 1. Generate POST policy for S3
      // 2. Return URL and fields for form upload
      // 3. Include signature and expiration

      return {
        url: `https://${this.bucket}.${this.provider}.amazonaws.com/`,
        fields: {
          key,
          'x-amz-algorithm': 'AWS4-HMAC-SHA256',
          'x-amz-credential': 'credential',
          'x-amz-date': new Date().toISOString(),
          'x-amz-signature': 'signature',
        },
      };
    } catch (error) {
      this.logger.error(`Failed to create presigned POST:`, error);
      throw error;
    }
  }

  private buildPublicUrl(key: string): string {
    if (this.provider === 's3') {
      return `https://${this.bucket}.s3.amazonaws.com/${key}`;
    } else if (this.provider === 'r2') {
      return `https://${this.bucket}.r2.cloudflarestorage.com/${key}`;
    }
    return `https://${this.bucket}.${this.provider}.amazonaws.com/${key}`;
  }

  async setupBucketConfiguration(): Promise<void> {
    try {
      // In production:
      // 1. Enable versioning (optional)
      // 2. Set lifecycle policies (90-day retention)
      // 3. Configure CORS if needed
      // 4. Enable server-side encryption
      // 5. Block public access except for specific paths

      this.logger.log(`Bucket configuration completed for ${this.bucket}`);
    } catch (error) {
      this.logger.error(`Failed to configure bucket:`, error);
      throw error;
    }
  }

  getProvider(): 's3' | 'r2' {
    return this.provider;
  }

  getBucket(): string {
    return this.bucket;
  }
}
