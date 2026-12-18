import { NextResponse } from 'next/server';
import { getPostsByCategory } from '@/lib/posts';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category')?.trim() || '';
    const offset = Math.max(0, parseInt(searchParams.get('offset') || '0', 10) || 0);
    const limit = Math.min(24, Math.max(1, parseInt(searchParams.get('limit') || '12', 10) || 12));

    if (!category) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 });
    }

    const allCategoryPosts = await getPostsByCategory(category);
    const posts = allCategoryPosts.slice(offset, offset + limit);
    const hasMore = offset + posts.length < allCategoryPosts.length;

    return NextResponse.json(
      {
        posts,
        total: allCategoryPosts.length,
        hasMore,
      },
      {
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=300',
        },
      }
    );
  } catch (error) {
    console.error('Paginated posts API error:', error);
    return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 });
  }
}

