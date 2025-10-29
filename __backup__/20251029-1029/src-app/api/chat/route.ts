import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateAIResponse } from '@/lib/groq'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { messages, projectId } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 })
    }

    let context = ''
    if (projectId) {
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .select(`
          *,
          companies!inner (
            name,
            industry,
            country,
            company_size,
            user_id
          )
        `)
        .eq('id', projectId)
        .eq('companies.user_id', user.id)
        .single()

      if (!project || projectError) {
        return NextResponse.json({ error: 'Project not found or access denied' }, { status: 404 })
      }

      // Safe access to ai_context_prompt (may not exist in types yet)
      if (project && 'ai_context_prompt' in project && project.ai_context_prompt) {
        context = project.ai_context_prompt as string
      }
    }

    const aiResponse = await generateAIResponse(messages, context)

    return NextResponse.json({ response: aiResponse })
  } catch (error: any) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate response' },
      { status: 500 }
    )
  }
}
