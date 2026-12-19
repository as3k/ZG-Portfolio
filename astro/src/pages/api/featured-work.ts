import type { APIRoute } from 'astro';

import { getFeaturedWork } from '../../lib/content-astro';

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const featuredWork = await getFeaturedWork();
    return new Response(JSON.stringify(featuredWork), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching featured work:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch featured work' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
};
