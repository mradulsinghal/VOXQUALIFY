import { notFound } from 'next/navigation';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { VoiceStudio } from '@/components/voice/VoiceStudio';

export const instant = false;

export default async function PublicCallPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = getSupabaseAdmin();

  const { data: org } = await supabase
    .from('organizations')
    .select('id, name, slug, vapi_assistant_id')
    .eq('slug', slug)
    .maybeSingle();

  if (!org || !org.vapi_assistant_id) {
    notFound();
  }

  return <VoiceStudio orgName={org.name} slug={org.slug} />;
}
