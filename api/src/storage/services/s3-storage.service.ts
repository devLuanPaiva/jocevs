import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  NoSuchKey,
  PutObjectCommand,
  type ListObjectsV2CommandOutput,
  type S3Client,
} from '@aws-sdk/client-s3';
import { Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { apiError } from '../../common/errors/api-error';
import type { StorageSettings } from '../rules/storage-settings.rule';

export const S3_CLIENT = Symbol('S3_CLIENT');
export const STORAGE_SETTINGS = Symbol('STORAGE_SETTINGS');

const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const REVALIDATED_CACHE_CONTROL = 'no-cache';
const JSON_CONTENT_TYPE = 'application/json; charset=utf-8';
const SAVE_FAILURE_DETAIL = 'Não foi possível salvar a imagem agora. Tente de novo em instantes.';
const DOCUMENT_FAILURE_DETAIL =
  'Não foi possível acessar o armazenamento agora. Tente de novo em instantes.';

export interface StoredObject {
  key: string;
  lastModified: Date | null;
}

interface StoredFile {
  key: string;
  body: Buffer | string;
  contentType: string;
  cacheControl: string;
}

function toStoredObjects(output: ListObjectsV2CommandOutput): StoredObject[] {
  return (output.Contents ?? []).flatMap((item) =>
    item.Key ? [{ key: item.Key, lastModified: item.LastModified ?? null }] : [],
  );
}

interface ReadyStorage {
  client: S3Client;
  settings: StorageSettings;
}

@Injectable()
export class S3StorageService {
  private readonly logger = new Logger(S3StorageService.name);

  public constructor(
    @Inject(S3_CLIENT) private readonly client: S3Client | null,
    @Inject(STORAGE_SETTINGS) private readonly settings: StorageSettings | null,
  ) {}

  public assertConfigured(): void {
    this.requireReady();
  }

  public publicUrl(key: string): string {
    return `${this.requireReady().settings.publicUrl}/${key}`;
  }

  public async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.run('save', SAVE_FAILURE_DETAIL, () =>
      this.send({ key, body, contentType, cacheControl: IMMUTABLE_CACHE_CONTROL }),
    );
  }

  public async putDocument(key: string, content: string): Promise<void> {
    await this.run('save the document', DOCUMENT_FAILURE_DETAIL, () =>
      this.send({
        key,
        body: content,
        contentType: JSON_CONTENT_TYPE,
        cacheControl: REVALIDATED_CACHE_CONTROL,
      }),
    );
  }

  public async getDocument(key: string): Promise<string | null> {
    return this.run('read the document', DOCUMENT_FAILURE_DETAIL, () => this.readText(key));
  }

  public async list(prefix: string): Promise<StoredObject[]> {
    return this.run('list', DOCUMENT_FAILURE_DETAIL, () => this.listAll(prefix));
  }

  public async remove(keys: string[]): Promise<void> {
    if (keys.length === 0) {
      return;
    }
    const { client, settings } = this.requireReady();
    await this.run('remove', SAVE_FAILURE_DETAIL, () =>
      client.send(
        new DeleteObjectsCommand({
          Bucket: settings.bucket,
          Delete: { Objects: keys.map((key) => ({ Key: key })), Quiet: true },
        }),
      ),
    );
  }

  private requireReady(): ReadyStorage {
    if (!this.client || !this.settings) {
      throw new ServiceUnavailableException(
        apiError('STORAGE_NOT_CONFIGURED', 'O armazenamento de imagens ainda não foi configurado.'),
      );
    }
    return { client: this.client, settings: this.settings };
  }

  private async send(file: StoredFile): Promise<void> {
    const { client, settings } = this.requireReady();
    await client.send(
      new PutObjectCommand({
        Bucket: settings.bucket,
        Key: file.key,
        Body: file.body,
        ContentType: file.contentType,
        CacheControl: file.cacheControl,
      }),
    );
  }

  private async readText(key: string): Promise<string | null> {
    const { client, settings } = this.requireReady();
    try {
      const output = await client.send(new GetObjectCommand({ Bucket: settings.bucket, Key: key }));
      return (await output.Body?.transformToString('utf-8')) ?? null;
    } catch (error) {
      if (error instanceof NoSuchKey) {
        return null;
      }
      throw error;
    }
  }

  private async listAll(prefix: string): Promise<StoredObject[]> {
    const { client, settings } = this.requireReady();
    const objects: StoredObject[] = [];
    let continuationToken: string | undefined;
    do {
      const output = await client.send(
        new ListObjectsV2Command({
          Bucket: settings.bucket,
          Prefix: prefix,
          ContinuationToken: continuationToken,
        }),
      );
      objects.push(...toStoredObjects(output));
      continuationToken = output.NextContinuationToken;
    } while (continuationToken);
    return objects;
  }

  private async run<T>(
    action: string,
    failureDetail: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    this.requireReady();
    try {
      return await operation();
    } catch (error) {
      this.logger.error(`Could not ${action} in the bucket`, error);
      throw new ServiceUnavailableException(apiError('STORAGE_UNAVAILABLE', failureDetail));
    }
  }
}
