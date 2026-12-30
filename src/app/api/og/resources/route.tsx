import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { EXPERIENCE_LABELS } from '@/lib/resources/schema';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
};

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const slug = sp.get('slug')?.trim() || '';
  const categorySlug = sp.get('category')?.trim() || '';
  const mode = sp.get('mode')?.trim() || '';

  let badge = 'ARRRY RESOURCES';
  let title = 'Tools I Trust. Resources I Recommend.';
  let description =
    'Curated developer tools, AI platforms, cloud hosting, and practical software evaluated by ARRRY.';

  if (mode === 'disclosure') {
    badge = 'TRANSPARENCY';
    title = 'Affiliate Disclosure & Editorial Standards';
    description =
      'How ARRRY curates developer resources, labels hands-on experience, and handles affiliate links.';
  } else {
    const features = getResourcesFeatureConfig();
    if (features.resourcesEnabled) {
      const supabase = createPublicSupabaseClient();
      if (supabase) {
        if (slug) {
          const { data } = await supabase
            .from('public_resources')
            .select('title, tagline, summary, category_name, experience_level')
            .eq('slug', slug)
            .maybeSingle();

          if (data?.title) {
            const exp =
              EXPERIENCE_LABELS[data.experience_level as keyof typeof EXPERIENCE_LABELS] ??
              'Recommended';
            badge = `${data.category_name ?? 'RESOURCE'} · ${exp.toUpperCase()}`;
            title = data.title;
            description =
              data.tagline ||
              data.summary ||
              'Technical overview, pricing, and practical notes in ARRRY Resources.';
          }
        } else if (categorySlug) {
          const { data } = await supabase
            .from('public_resource_categories')
            .select('name, description')
            .eq('slug', categorySlug)
            .maybeSingle();

          if (data?.name) {
            badge = 'RESOURCE CATEGORY';
            title = `${data.name} Tools & Resources`;
            description =
              data.description ||
              `Curated ${data.name} platforms and tools reviewed by ARRRY.`;
          }
        }
      }
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#1C222B',
          color: '#FFFFFF',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: 'rgba(0, 120, 98, 0.22)',
              border: '1px solid #007862',
              borderRadius: '9999px',
              padding: '8px 20px',
              fontSize: '18px',
              fontWeight: 600,
              color: '#6EE7B7',
              letterSpacing: '0.06em',
            }}
          >
            {badge}
          </div>
          <div
            style={{
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: '#E5E9E8',
            }}
          >
            ARRRY
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '980px' }}>
          <div
            style={{
              fontSize: title.length > 38 ? '48px' : '58px',
              fontWeight: 700,
              lineHeight: 1.12,
              color: '#FFFFFF',
            }}
          >
            {title.slice(0, 96)}
          </div>
          <div
            style={{
              fontSize: '26px',
              lineHeight: 1.4,
              color: '#CBD5E1',
            }}
          >
            {description.slice(0, 150)}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #2C313B',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#94A3B8',
          }}
        >
          <span>Your Idea, Our Code.</span>
          <span style={{ color: '#6EE7B7' }}>arrry.in/resources</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: CACHE_HEADERS,
    },
  );
}
