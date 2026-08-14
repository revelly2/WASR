import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://driabhvjjweqqnxxptmd.supabase.co'
const supabaseKey = 'sb_publishable_NrO8EPksdx4YtJb3EFyK-g_jb2IsvLJ'
const supabase = createClient(supabaseUrl, supabaseKey)

async function test() {
  const { data, error } = await supabase.from('vulnerabilities').select('*')
  console.log('Error:', error)
  console.log('Data count:', data?.length)
  console.log('Last item:', data?.[data.length - 1])
}

test()
