import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async semanticSearch(query: string, filters: { minPrice?: number; maxPrice?: number; brandId?: string }) {
    const embedding = await this.generateEmbedding(query);
    if (embedding.length > 0) {
      const vectorResults = await this.vectorSearchByEmbedding(embedding, 20);
      if (vectorResults.length > 0) {
        return vectorResults;
      }
    }

    return this.prisma.product.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { tags: { has: query.toLowerCase() } },
        ],
        price:
          filters.minPrice || filters.maxPrice
            ? { gte: filters.minPrice ?? 0, lte: filters.maxPrice ?? undefined }
            : undefined,
        brandId: filters.brandId,
      },
      include: { brand: true, variants: true },
      take: 20,
      orderBy: [{ popularity: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async vectorSearchByEmbedding(embedding: number[], limit = 20): Promise<Array<Record<string, unknown>>> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    return this.prisma.$queryRawUnsafe(
      `SELECT id, name, description, price, "discountPrice", "imageUrls"
       FROM "Product"
       WHERE "deletedAt" IS NULL AND embedding IS NOT NULL
       ORDER BY embedding <=> '${vectorLiteral}'::vector
       LIMIT $1`,
      limit,
    ) as Promise<Array<Record<string, unknown>>>;
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    const key = process.env.OPENAI_API_KEY;
    if (!key || key === 'replace_me') return [];

    try {
      const response = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model: 'text-embedding-3-small', input: text }),
      });

      if (!response.ok) return [];

      const json = (await response.json()) as { data?: Array<{ embedding?: number[] }> };
      return json.data?.[0]?.embedding ?? [];
    } catch {
      return [];
    }
  }
}
